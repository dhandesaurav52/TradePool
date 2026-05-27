import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

function getEnvFilename(): string {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.url) {
      return fileURLToPath(import.meta.url);
    }
  } catch (e) {
    // Ignore error
  }
  return '';
}

const __filename = getEnvFilename();
const __dirname = __filename ? path.dirname(__filename) : process.cwd();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Razorpay
  const razorpay = new Razorpay({
    key_id: process.env.VITE_RAZORPAY_KEY_ID || '',
    key_secret: process.env.RAZORPAY_KEY_SECRET || '',
  });

  // Razorpay Order Creation
  app.post('/api/razorpay/order', async (req, res) => {
    try {
      const { amount, currency = 'INR', receipt } = req.body;
      
      const options = {
        amount: Math.round(Number(amount) * 100), // amount in the smallest currency unit (paise for INR), must be integer
        currency,
        receipt: receipt ? String(receipt).slice(0, 40) : `rec_${Date.now()}`,
      };

      const order = await razorpay.orders.create(options);
      res.json(order);
    } catch (error) {
      console.error('Razorpay Order Error:', error);
      res.status(500).json({ error: 'Failed to create Razorpay order' });
    }
  });

  // Razorpay Signature Verification
  app.post('/api/razorpay/verify', async (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
      const secret = process.env.RAZORPAY_KEY_SECRET || '';

      const body = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(body.toString())
        .digest('hex');

      if (expectedSignature === razorpay_signature) {
        res.json({ status: 'ok', message: 'Payment verified successfully' });
      } else {
        res.status(400).json({ status: 'error', message: 'Invalid signature' });
      }
    } catch (error) {
      console.error('Verification Error:', error);
      res.status(500).json({ error: 'Verification failed' });
    }
  });

  // AI assistant tool suite powered by Gemini
  app.post('/api/gemini/assist', async (req, res) => {
    try {
      const { text, action, pair, direction, entry, tp, sl } = req.body;
      if (!text && !pair) {
        return res.status(400).json({ error: 'Raw text or trading context is required for AI actions.' });
      }

      const ai = getGeminiClient();
      let prompt = '';

      switch (action) {
        case 'rewrite':
          prompt = `You are an elite, institutional Bloomberg-level crypto and forex trading analyst.
Given the following raw thoughts / signal message: "${text}"
Rewrite it into a highly professional, clinical, and sophisticated market broadcast updates.
Use tactical terminology such as "mitigated", "liquidity sweep", "order block", "imbalance fill", "volume delta".
Keep it concise, scannable, and extremely polished.
Never use generic marketing slogans or unneeded exclamation marks. Return ONLY the rewritten text.`;
          break;

        case 'improve':
          prompt = `You are a professional trading broadcast content optimizer.
Take this message: "${text}"
Enhance its visual hierarchy and readability on platforms like Telegram or WhatsApp using elegant text formatting:
- Use bold headers (e.g. **TRADEP00L PROTOCOL**, **MARKET NARRATIVE**).
- Structure trading parameters cleanly if they exist (Pair: ${pair || 'N/A'}, Action: ${direction || 'N/A'}, Entry: ${entry || 'N/A'}, SL: ${sl || 'N/A'}, TP: ${tp || 'N/A'}).
- Keep it highly professional, clean, with ample empty space and strong markdown formatting.
- Only return the optimized markdown text itself.`;
          break;

        case 'shorten':
          prompt = `You are a micro-broadcaster. Condense the following message to be extremely brief, punchy and easily read on a mobile smartwatch notification:
"${text}"
Ensure you retain critical trading metrics if present (such as Pair, Direction, Entry, SL, TP).
Keep the response under 150 characters if possible.
Only return the shortened text.`;
          break;

        case 'expand':
          prompt = `You are a senior hedge fund strategist. Expand this brief trading note:
"${text}"
Elaborate on the market psychology of this setup, explain what the underlying institutional liquidity movement means, and add a brief 2-sentence note on proper risk management (position sizing).
Keep the final output highly structured and formatted with clean bullet points.
Only return the expanded text.`;
          break;

        default:
          return res.status(400).json({ error: `Invalid action specified: ${action}` });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          temperature: 0.6,
        }
      });

      const outputText = response.text || '';
      res.json({ output: outputText.trim() });
    } catch (error: any) {
      console.error('[Gemini AI Assist Error]:', error);
      res.status(500).json({ error: error.message || 'Gemini AI reasoning failed.' });
    }
  });

  // FCS API Proxy to bypass browser CORS restrictions
  app.get('/api/fcs/latest', async (req, res) => {
    try {
      const { symbol, access_key, type } = req.query;
      const keyToUse = access_key || process.env.FCS_API_KEY || process.env.VITE_FCS_API_KEY;
      if (!keyToUse) {
        return res.status(400).json({ error: 'Access key is required. Please set FCS_API_KEY in your env secrets.' });
      }
      if (!symbol) {
        return res.status(400).json({ error: 'Symbol is required' });
      }
      const apiType = type === 'indices' ? 'indices' : 'forex';
      const fcsUrl = `https://fcsapi.com/api-v3/${apiType}/latest?symbol=${symbol}&access_key=${keyToUse}`;
      
      console.log(`[FCS API Proxy] Fetching ${apiType} for symbol: ${symbol}`);
      const response = await fetch(fcsUrl);
      if (!response.ok) {
        return res.status(response.status).json({ error: `FCS API responded with status ${response.status}` });
      }
      
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        res.json(data);
      } else {
        const rawText = await response.text();
        console.warn(`[FCS API Proxy] Received non-JSON response from Web service:`, rawText.slice(0, 300));
        res.status(502).json({ 
          error: 'FCS API service returned non-JSON payload', 
          details: rawText.slice(0, 150) 
        });
      }
    } catch (error: any) {
      console.error('[FCS API Proxy Error]:', error);
      res.status(500).json({ error: error.message || 'FCS API proxy request failed' });
    }
  });

  // Helper to convert URL/Base64 to Blob for Telegram binary file upload
  async function getBlobFromUrlOrBase64(imageUrl: string): Promise<{ blob: Blob; filename: string } | null> {
    try {
      if (imageUrl.startsWith('data:')) {
        const match = imageUrl.match(/^data:([^;]+);base64,(.+)$/);
        if (!match) return null;
        const mimeType = match[1];
        const base64Data = match[2];
        const buffer = Buffer.from(base64Data, 'base64');
        
        let ext = 'png';
        if (mimeType.includes('jpeg') || mimeType.includes('jpg')) ext = 'jpeg';
        else if (mimeType.includes('gif')) ext = 'gif';
        else if (mimeType.includes('webp')) ext = 'webp';
        
        const blob = new Blob([buffer], { type: mimeType });
        return { blob, filename: `chart.${ext}` };
      } else if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
        const response = await fetch(imageUrl);
        if (!response.ok) {
          console.warn(`[getBlobFromUrlOrBase64] fetch failed: ${response.statusText}`);
          return null;
        }
        const contentType = response.headers.get('content-type') || 'image/png';
        const arrayBuffer = await response.arrayBuffer();
        
        let ext = 'png';
        if (contentType.includes('jpeg') || contentType.includes('jpg')) ext = 'jpeg';
        else if (contentType.includes('gif')) ext = 'gif';
        else if (contentType.includes('webp')) ext = 'webp';

        const blob = new Blob([arrayBuffer], { type: contentType });
        return { blob, filename: `chart.${ext}` };
      }
    } catch (err) {
      console.warn('[getBlobFromUrlOrBase64] failed to parse/fetch imageUrl:', err);
    }
    return null;
  }

  // Telegram Bot API Proxy (Secure wrapper)
  app.post('/api/telegram/send', async (req, res) => {
    try {
      const { botToken, chatId, message, imageUrl, parseMode = 'Markdown' } = req.body;
      if (!botToken || !chatId || !message) {
        return res.status(400).json({ error: 'Missing parameters: botToken, chatId, and message are required.' });
      }

      let response;
      let usedPhotoEndpoint = false;

      // Try sending with photo first, if an imageUrl is provided
      if (imageUrl) {
        try {
          const photoUrl = `https://api.telegram.org/bot${botToken}/sendPhoto`;

          // If imageUrl is local or formatted, attempt binary upload
          if (imageUrl.startsWith('data:') || imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
            const parsed = await getBlobFromUrlOrBase64(imageUrl);
            if (parsed) {
              const { blob, filename } = parsed;
              const formData = new FormData();
              formData.append('chat_id', chatId);
              formData.append('caption', message);
              formData.append('parse_mode', parseMode);
              formData.append('photo', blob, filename);

              console.log(`[Telegram Proxy] Dispatched sendPhoto via multipart upload (${filename}, ${blob.size} bytes)`);
              response = await fetch(photoUrl, {
                method: 'POST',
                body: formData,
              });
            }
          }

          // If getBlobFromUrlOrBase64 failed or returned null, try the standard JSON web reference fallback
          if (!response) {
            console.log(`[Telegram Proxy] Falling back to standard sendPhoto JSON request.`);
            response = await fetch(photoUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                chat_id: chatId,
                photo: imageUrl,
                caption: message,
                parse_mode: parseMode,
              }),
            });
          }
          
          if (response && response.ok) {
            usedPhotoEndpoint = true;
          } else {
            const errDetails = response ? await response.text() : 'No response generated';
            console.warn('[Telegram sendPhoto failed, falling back to sendMessage]:', errDetails);
          }
        } catch (photoError) {
          console.warn('[Telegram sendPhoto error, falling back to sendMessage]:', photoError);
        }
      }

      // Fallback to text message if sendPhoto was not used / failed
      if (!usedPhotoEndpoint) {
        const textUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
        response = await fetch(textUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: parseMode,
          }),
        });
      }

      if (!response || !response.ok) {
        const errorText = response ? await response.text() : 'No response from Telegram API';
        return res.status(response ? response.status : 500).json({ 
          error: `Telegram API error`, 
          details: errorText 
        });
      }

      const result = await response.json();
      res.json({ status: 'ok', result });
    } catch (error: any) {
      console.error('[Telegram API Proxy Error]:', error);
      res.status(500).json({ error: error.message || 'Failed to dispatch telegram notification.' });
    }
  });



  // Handle legacy client polling safely to prevent HTML parsing errors on transition
  app.get('/api/whatsapp/status', (req, res) => {
    res.json({ 
      status: 'DISABLED', 
      qrCode: null, 
      statusMessage: 'WhatsApp automation integration has been removed.', 
      logs: [] 
    });
  });

  app.get('/api/whatsapp/groups', (req, res) => {
    res.json({ 
      status: 'ok', 
      groups: [] 
    });
  });

  app.post('/api/whatsapp/send', (req, res) => {
    res.json({ 
      status: 'ok', 
      message: 'Service is disabled' 
    });
  });



  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    
    // Layered, highly-optimized caching policy:
    // 1. Permanently cache fingerprinted/hashed Vite assets since their contents never change
    app.use('/assets', express.static(path.join(distPath, 'assets'), {
      maxAge: '1y',
      immutable: true,
      fallthrough: false
    }));

    // 2. Cache general root-level static files (images, icons, fonts)
    app.use(express.static(distPath, {
      maxAge: '1h',
      setHeaders: (res, filePath) => {
        const baseName = path.basename(filePath);
        // Never cache HTML files, Service Workers, or Web Manifests so updates are detected immediately
        if (baseName.endsWith('.html') || baseName === 'sw.js' || baseName.endsWith('.webmanifest')) {
          res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        }
      }
    }));

    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
