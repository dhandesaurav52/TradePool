import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
        amount: amount * 100, // amount in the smallest currency unit (paise for INR)
        currency,
        receipt,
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

  // Lazy Gemini initialization to prevent crash on startup if GEMINI_API_KEY is missing
  let aiClient: any = null;
  function getGeminiClient() {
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

  // GEMINI AI Chart Image OCR / Extraction Route
  app.post('/api/ocr-chart', async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: 'imageBase64 parameter is required' });
      }

      // Check if API key exists
      if (!process.env.GEMINI_API_KEY) {
        // Return dummy / structured default so user gets nice mocked suggestions if API key is not active
        return res.json({
          mocked: true,
          pair: 'BTC/USD',
          action: 'BUY',
          entry: '67500.00',
          sl: '66800.00',
          tp: '69000.00',
          confidence: '85%',
          reason: 'Price breaking resistance pivot with strong bullish volume (Simulated Offline OCR Mode).'
        });
      }

      const ai = getGeminiClient();
      const prompt = `Analyze this TradingView chart screenshot, technical chart, or financial image.
Extract the following details as structured JSON (ensure a clean JSON string inside the text response):
- pair (the matching currency or asset, e.g. "EUR/USD", "GBP/USD", "USD/JPY", "XAU/USD", "BTC/USD", "ETH/USD", "NAS100", "US30")
- action (strictly "BUY" or "SELL")
- entry (numerical entry price level if detected, as string)
- sl (suggested or detected stop loss price level, as string)
- tp (suggested or detected target or take profit price level, as string)
- confidence (estimated trade probability/confidence, e.g. "90%")
- reason (a concise 1-2 sentence technical analysis explanation, e.g. "Breaking out of inverted head & shoulders pattern with high volume.")

Return STRICTLY valid JSON with these exact keys: "pair", "action", "entry", "sl", "tp", "confidence", "reason". No extra markings or wrapping like \`\`\`json.`;

      const imagePart = {
        inlineData: {
          mimeType: mimeType || 'image/png',
          data: imageBase64,
        },
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [imagePart, { text: prompt }],
        config: {
          responseMimeType: 'application/json',
        },
      });

      const textResult = response.text || '{}';
      const data = JSON.parse(textResult.trim());
      res.json(data);
    } catch (error: any) {
      console.error('OCR Chart Endpoint Error:', error);
      res.status(500).json({ error: error.message || 'Failed to analyze chart image' });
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
      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error('[FCS API Proxy Error]:', error);
      res.status(500).json({ error: error.message || 'FCS API proxy request failed' });
    }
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
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
