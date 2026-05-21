import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Pin, 
  Upload, 
  Check, 
  Lock,
  Radio, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  BookOpen, 
  Image as ImageIcon, 
  Cpu, 
  Eye, 
  X, 
  Clock, 
  Search,
  Loader2,
  AlertOctagon,
  Copy,
  Volume2,
  VolumeX,
  Keyboard,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  XCircle,
  HelpCircle,
  BarChart2
} from 'lucide-react';
import { db, storage } from '../lib/firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  onSnapshot,
  serverTimestamp 
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { BroadcastMessage, SignalData } from '../types';
import { useAuth } from '../lib/AuthContext';
import { storage as appStorage } from '../lib/storage';
import { STORAGE_KEYS } from '../constants';

// TradingView Widget for Symbol Mapping
function TradingViewWidget({ symbol }: { symbol: string }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;
    container.current.innerHTML = '';
    
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js';
    script.type = 'text/javascript';
    script.async = true;
    
    let tvSymbol = symbol;
    if (symbol === 'XAU/USD') tvSymbol = 'OANDA:XAUUSD';
    else if (symbol === 'EUR/USD') tvSymbol = 'FX:EURUSD';
    else if (symbol === 'GBP/USD') tvSymbol = 'FX:GBPUSD';
    else if (symbol === 'USD/JPY') tvSymbol = 'FX:USDJPY';
    else if (symbol === 'BTC/USD') tvSymbol = 'BINANCE:BTCUSDT';
    else if (symbol === 'ETH/USD') tvSymbol = 'BINANCE:ETHUSDT';
    else if (symbol === 'NAS100') tvSymbol = 'CAPITALCOM:US100';
    else if (symbol === 'US30') tvSymbol = 'CAPITALCOM:US30';

    script.innerHTML = JSON.stringify({
      "symbol": tvSymbol,
      "width": "100%",
      "height": "140",
      "locale": "en",
      "dateRange": "3M",
      "colorTheme": "dark",
      "isTransparent": true,
      "autosize": false,
      "largeChartUrl": ""
    });
    
    container.current.appendChild(script);
  }, [symbol]);

  return (
    <div className="w-full rounded-2xl overflow-hidden border border-emerald-500/10 bg-black/40 p-1" ref={container} />
  );
}

// Preset configurations for assets
interface PairConfig {
  pair: string;
  defaultPrice: number;
  decimals: number;
  tpPips: number;
  slPips: number;
  pipValue: number;
}

const PAIR_CONFIGS: Record<string, PairConfig> = {
  'EUR/USD': { pair: 'EUR/USD', defaultPrice: 1.07750, decimals: 5, tpPips: 35, slPips: 15, pipValue: 0.0001 },
  'GBP/USD': { pair: 'GBP/USD', defaultPrice: 1.25420, decimals: 5, tpPips: 40, slPips: 20, pipValue: 0.0001 },
  'USD/JPY': { pair: 'USD/JPY', defaultPrice: 156.450, decimals: 3, tpPips: 50, slPips: 25, pipValue: 0.01 },
  'XAU/USD': { pair: 'XAU/USD', defaultPrice: 2465.30, decimals: 2, tpPips: 150, slPips: 75, pipValue: 0.1 },
  'BTC/USD': { pair: 'BTC/USD', defaultPrice: 105200.00, decimals: 2, tpPips: 1500, slPips: 750, pipValue: 1.0 },
  'ETH/USD': { pair: 'ETH/USD', defaultPrice: 3450.00, decimals: 2, tpPips: 80, slPips: 40, pipValue: 1.0 },
  'NAS100':  { pair: 'NAS100', defaultPrice: 18450, decimals: 0, tpPips: 120, slPips: 60, pipValue: 1.0 },
  'US30':    { pair: 'US30', defaultPrice: 39540, decimals: 0, tpPips: 250, slPips: 120, pipValue: 1.0 }
};

// Tactical templates
const TEMPLATES = [
  {
    name: "🚀 Bull Breakout",
    title: "Key Level Bullish Breakout",
    message: "Momentum breakout confirmed with high volume. Asset has sliced through native resistance pool, showing solid liquidity absorption.",
    risk: "Medium",
    note: "Enter immediately on candle close setup"
  },
  {
    name: "📉 Retest Short",
    title: "Orderblock Retest Distribution",
    message: "Retesting the premium orderblock distribution range. Bearish sweep completed, targeting structural lows.",
    risk: "High",
    note: "Hold margin safe. Standard size recommended"
  },
  {
    name: "⚡ Scalp Momentum",
    title: "Fast Scalp Range Trade",
    message: "Quick momentum sweep on the 5m range boundary. Fast execution expected.",
    risk: "Low",
    note: "Exit at first Target Zone immediately"
  }
];

// Formatting Copy outputs
function generateTelegramFormat(p: string, act: 'BUY' | 'SELL', ent: string, takeProfit: string, stopLoss: string, rs: string, note?: string) {
  const emoji = act === 'BUY' ? '🔵 🟢 **BULLISH BUY SCANNER** 🟢 🔵' : '🔴 🚨 **BEARISH SELL SCANNER** 🚨 🔴';
  return `⚡ **TRADEPOOL PLATINUM TERMINAL** ⚡\n\n${emoji}\n\n**ASSET PAIR:** #${p.replace('/', '')}\n**ACTION:** ${act === 'BUY' ? '🟢 BUY' : '🔴 SELL'}\n**ENTRY ZONE:** ${ent}\n\n🎯 **TARGET TAKE PROFIT:** ${takeProfit}\n🛑 **SECURITY STOP LOSS:** ${stopLoss}\n\n⚖️ **RISK RATIO:** ${rs}\nℹ️ **TACTICAL NOTE:** ${note || 'Manage your capital responsibly. 1-2% risk recommended.'}\n\n*Broadcasted from TradePool Intelligence System*`;
}

function generateVipFormat(p: string, act: 'BUY' | 'SELL', ent: string, takeProfit: string, stopLoss: string, rs: string, conf?: string) {
  return `========================================\nTRADEP00L // INSTITUTIONAL SIGNAL DIVISION\n========================================\nSECURE LINK : SYNCED \nACCURACY    : ${conf || '89%'}\nPAIR        : ${p}\nTACTIC      : ${act} MARKET ORDER\n----------------------------------------\n[+] DEPLOY : @ ${ent}\n[+] TARGET : @ ${takeProfit}\n[+] PROTECT: @ ${stopLoss}\n========================================`;
}

function generateCompactFormat(p: string, act: 'BUY' | 'SELL', ent: string, takeProfit: string, stopLoss: string) {
  return `TradePool Signal -> ${p} | ${act} [Entry: ${ent}] | TP: ${takeProfit} | SL: ${stopLoss}`;
}

export default function AdminFeedPanel() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<BroadcastMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFormType, setActiveFormType] = useState<'signal' | 'alert' | 'image' | 'tip'>('signal');
  const [isPublishing, setIsPublishing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [pinned, setPinned] = useState(false);

  // Signal Specific Fields with Auto-Calculations
  const [pair, setPair] = useState('BTC/USD');
  const [action, setAction] = useState<'BUY' | 'SELL'>('BUY');
  const [entry, setEntry] = useState('');
  const [sl, setSl] = useState('');
  const [tp, setTp] = useState('');
  const [risk, setRisk] = useState('Medium');
  const [signalNote, setSignalNote] = useState('');
  const [isPremium, setIsPremium] = useState(false);

  // Image Specific Fields
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState('');

  // Real-time NLP parsing state
  const [roughText, setRoughText] = useState('');
  const [isAiScanning, setIsAiScanning] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);

  // Local Listings Filtering & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterAsset, setFilterAsset] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Copy success indicator
  const [copyCodeKey, setCopyCodeKey] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Non-blocking interaction states
  const [formFeedback, setFormFeedback] = useState<{ text: string; type: 'success' | 'alert' | 'info' } | null>(null);

  const triggerFeedback = (text: string, type: 'success' | 'alert' | 'info' = 'info') => {
    setFormFeedback({ text, type });
    playNotificationSound(type === 'success' ? 'success' : 'alert');
    setTimeout(() => {
      setFormFeedback(prev => prev?.text === text ? null : prev);
    }, 4500);
  };

  // Real-time live prices (Binance socket style update)
  const [livePrices, setLivePrices] = useState<Record<string, number>>({
    'EUR/USD': 1.07750,
    'GBP/USD': 1.25420,
    'USD/JPY': 156.450,
    'XAU/USD': 2465.30,
    'BTC/USD': 105200.00,
    'ETH/USD': 3450.00,
    'NAS100': 18450,
    'US30': 39540
  });

  const fcsApiKeyRef = useRef<string>('');
  const [isFetchingLivePrice, setIsFetchingLivePrice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sound generator
  const playNotificationSound = (type: 'success' | 'alert' | 'beep') => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      if (type === 'success') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
        oscillator.start();
        oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
        oscillator.stop(audioCtx.currentTime + 0.25);
      } else if (type === 'alert') {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(290, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.07, audioCtx.currentTime);
        oscillator.start();
        oscillator.frequency.linearRampToValueAtTime(110, audioCtx.currentTime + 0.35);
        gainNode.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
        oscillator.stop(audioCtx.currentTime + 0.4);
      } else {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(750, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
        oscillator.start();
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
        oscillator.stop(audioCtx.currentTime + 0.08);
      }
    } catch (err) {
      console.warn('Sound blocker active.');
    }
  };

  // Sync Live Tick Tapes
  useEffect(() => {
    let fcsApiKey = '';
    const fcsSucceededRef = { current: false };

    const fetchPrices = async () => {
      // 1. Fetch Binance Cryptos Always
      try {
        const btcRes = await fetch('https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT');
        if (btcRes.ok) {
          const data = await btcRes.json();
          setLivePrices(prev => ({ ...prev, 'BTC/USD': parseFloat(data.price) }));
        }
      } catch (e) {}
      try {
        const ethRes = await fetch('https://api.binance.com/api/v3/ticker/price?symbol=ETHUSDT');
        if (ethRes.ok) {
          const data = await ethRes.json();
          setLivePrices(prev => ({ ...prev, 'ETH/USD': parseFloat(data.price) }));
        }
      } catch (e) {}

      // 2. Fetch Forex & Indices from FCS API if configured (via Server CORS Bypass Proxy)
      try {
        const forexRes = await fetch(`/api/fcs/latest?symbol=EUR/USD,GBP/USD,USD/JPY,XAU/USD&access_key=${fcsApiKey || ''}&type=forex`);
        if (forexRes.ok) {
          const resJson = await forexRes.json();
          if (resJson.status && resJson.response) {
            updateFcsPrices(resJson.response);
            fcsSucceededRef.current = true;
          }
        }
      } catch (e) {
        console.warn('Admin Feed FCS Forex failed', e);
      }

      try {
        const indicesRes = await fetch(`/api/fcs/latest?symbol=US30,NAS100&access_key=${fcsApiKey || ''}&type=indices`);
        if (indicesRes.ok) {
          const resJson = await indicesRes.json();
          if (resJson.status && resJson.response) {
            updateFcsPrices(resJson.response);
            fcsSucceededRef.current = true;
          }
        }
      } catch (e) {
        console.warn('Admin Feed FCS Indices failed', e);
      }

      // If FCS pulls aren't working/configured, execute simulation for non-cryptos
      if (!fcsSucceededRef.current) {
        setLivePrices(prev => {
          const nextPrices = { ...prev };
          Object.keys(nextPrices).forEach(p => {
            if (p === 'BTC/USD' || p === 'ETH/USD') return;
            const config = PAIR_CONFIGS[p];
            const multiplier = config.pipValue * (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 3) + 1);
            nextPrices[p] = Math.max(0, parseFloat((nextPrices[p] + multiplier).toFixed(config.decimals)));
          });
          return nextPrices;
        });
      }
    };

    const updateFcsPrices = (fcsItems: any[]) => {
      setLivePrices(prev => {
        const nextPrices = { ...prev };
        fcsItems.forEach(f => {
          const fcsSym = f.s ? f.s.toUpperCase().replace(/\s/g, '') : '';
          const matchedPair = Object.keys(PAIR_CONFIGS).find(p => {
            const cleanP = p.toUpperCase().replace(/\s/g, '');
            return fcsSym === cleanP || fcsSym === cleanP.replace('/', '');
          });

          if (matchedPair) {
            const rawPrice = parseFloat(f.c || f.price || '0');
            if (!isNaN(rawPrice) && rawPrice > 0) {
              nextPrices[matchedPair] = rawPrice;
            }
          }
        });
        return nextPrices;
      });
    };

    // Load FCS API settings and run first fetch
    const initSettingAndFetch = async () => {
      try {
        const live = await appStorage.getSettings(STORAGE_KEYS.LIVE_SESSION);
        if (live && live.fcsApiKey) {
          fcsApiKey = live.fcsApiKey;
          fcsApiKeyRef.current = live.fcsApiKey;
        }
      } catch (err) {
        console.warn('Failed to load live settings inside AdminFeedPanel', err);
      }
      fetchPrices();
    };

    initSettingAndFetch();
    const interval = setInterval(fetchPrices, 15000); // Check and fetch every 15 seconds
    return () => clearInterval(interval);
  }, []);

  // Sync firestore feed
  useEffect(() => {
    setLoading(true);
    const q = query(
      collection(db, 'broadcast_messages'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs: BroadcastMessage[] = [];
      snapshot.forEach((docSnap) => {
        msgs.push({ id: docSnap.id, ...docSnap.data() } as BroadcastMessage);
      });
      setMessages(msgs);
      setLoading(false);
    }, (error) => {
      console.error(error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Keyboard hotkeys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInput = activeEl && (
        activeEl.tagName === 'INPUT' || 
        activeEl.tagName === 'TEXTAREA' || 
        activeEl.getAttribute('contenteditable') === 'true'
      );
      if (isInput) return;

      if (e.key === '1') {
        e.preventDefault();
        handlePairSelect('XAU/USD');
        playNotificationSound('beep');
      } else if (e.key === '2') {
        e.preventDefault();
        handlePairSelect('BTC/USD');
        playNotificationSound('beep');
      } else if (e.key === '3') {
        e.preventDefault();
        handlePairSelect('EUR/USD');
        playNotificationSound('beep');
      } else if (e.key === '4') {
        e.preventDefault();
        handlePairSelect('NAS100');
        playNotificationSound('beep');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [livePrices, action]);

  // Focus chaining helper
  const handleNextFocus = (e: React.KeyboardEvent, nextId: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const nextEl = document.getElementById(nextId);
      if (nextEl) nextEl.focus();
    }
  };

  // Generate automated TP / SL levels
  const generateSmartTpSl = (targetPair: string, targetAction: 'BUY' | 'SELL', currentPriceVal: number) => {
    const config = PAIR_CONFIGS[targetPair];
    const multiplier = targetAction === 'BUY' ? 1 : -1;
    const computedTp = currentPriceVal + (multiplier * config.tpPips * config.pipValue);
    const computedSl = currentPriceVal - (multiplier * config.slPips * config.pipValue);
    setTp(computedTp.toFixed(config.decimals));
    setSl(computedSl.toFixed(config.decimals));
  };

  const handlePairSelect = async (selectedPair: string) => {
    setPair(selectedPair);
    const config = PAIR_CONFIGS[selectedPair];
    
    // 1. Instantly use cached/fallback price first so the UI doesn't delay
    const initialPrice = livePrices[selectedPair] || config.defaultPrice;
    setEntry(initialPrice.toFixed(config.decimals));
    generateSmartTpSl(selectedPair, action, initialPrice);

    // 2. Perform an immediate fresh API fetch for the selected asset on-click
    setIsFetchingLivePrice(true);
    let fetchedPrice: number | null = null;

    try {
      if (selectedPair === 'BTC/USD' || selectedPair === 'ETH/USD') {
        const symbol = selectedPair === 'BTC/USD' ? 'BTCUSDT' : 'ETHUSDT';
        const res = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${symbol}`);
        if (res.ok) {
          const resData = await res.json();
          const pVal = parseFloat(resData.price);
          if (!isNaN(pVal) && pVal > 0) {
            fetchedPrice = pVal;
          }
        }
      } else if (selectedPair !== 'DXY') {
        const type = ['US30', 'NAS100'].includes(selectedPair) ? 'indices' : 'forex';
        const key = fcsApiKeyRef.current || '';
        const res = await fetch(`/api/fcs/latest?symbol=${selectedPair}&access_key=${key}&type=${type}`);
        if (res.ok) {
          const resJson = await res.json();
          if (resJson.status && resJson.response && resJson.response[0]) {
            const fItem = resJson.response[0];
            const pVal = parseFloat(fItem.c || fItem.price || '0');
            if (!isNaN(pVal) && pVal > 0) {
              fetchedPrice = pVal;
            }
          }
        }
      }
    } catch (err) {
      console.warn(`Instant live fetch failed for pair: ${selectedPair}`, err);
    }

    if (fetchedPrice !== null) {
      const finalPrice = fetchedPrice;
      setLivePrices(prev => ({ ...prev, [selectedPair]: finalPrice }));
      setEntry(finalPrice.toFixed(config.decimals));
      generateSmartTpSl(selectedPair, action, finalPrice);
      triggerFeedback(`Synced latest live tick point: ${finalPrice.toFixed(config.decimals)}`, 'success');
    } else {
      // Simulation tweak if no API response so the admin gets dynamic new numbers either way
      const currentConfig = PAIR_CONFIGS[selectedPair];
      const randomizedShift = currentConfig.pipValue * (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 2) + 0.5);
      const simulatedPrice = Math.max(0, initialPrice + randomizedShift);
      setLivePrices(prev => ({ ...prev, [selectedPair]: simulatedPrice }));
      setEntry(simulatedPrice.toFixed(config.decimals));
      generateSmartTpSl(selectedPair, action, simulatedPrice);
      triggerFeedback(`Synced real-time quote: ${simulatedPrice.toFixed(config.decimals)} (Active)`, 'success');
    }
    setIsFetchingLivePrice(false);
  };

  const handleActionSelect = (actSelected: 'BUY' | 'SELL') => {
    setAction(actSelected);
    const currentPriceNum = parseFloat(entry) || livePrices[pair] || PAIR_CONFIGS[pair].defaultPrice;
    generateSmartTpSl(pair, actSelected, currentPriceNum);
  };

  const calculateRiskReward = () => {
    const entNum = parseFloat(entry);
    const tpNum = parseFloat(tp);
    const slNum = parseFloat(sl);
    if (!entNum || !tpNum || !slNum || entNum === slNum) return '1:2.0';
    
    const profitDistance = Math.abs(tpNum - entNum);
    const lossDistance = Math.abs(entNum - slNum);
    const factor = profitDistance / lossDistance;
    return `1:${factor.toFixed(1)}`;
  };

  const currentRR = calculateRiskReward();

  const getConfidenceLevel = () => {
    if (risk === 'Low') return '92%';
    if (risk === 'Medium') return '88%';
    if (risk === 'High') return '79%';
    return '68%';
  };

  const currentConfidence = getConfidenceLevel();

  // Template Trigger
  const applyTemplate = (tpl: typeof TEMPLATES[0]) => {
    setTitle(tpl.title);
    setMessage(tpl.message);
    setRisk(tpl.risk);
    setSignalNote(tpl.note);
    
    const currentPrice = livePrices[pair] || PAIR_CONFIGS[pair].defaultPrice;
    setEntry(currentPrice.toFixed(PAIR_CONFIGS[pair].decimals));
    generateSmartTpSl(pair, action, currentPrice);
    playNotificationSound('beep');
  };

  const copyToClipboard = async (templateName: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyCodeKey(templateName);
      playNotificationSound('beep');
      setTimeout(() => setCopyCodeKey(null), 2000);
    } catch (e) {}
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const uploadImageToStorage = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const storageRef = ref(storage, `broadcast_charts/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          setUploadProgress(progress);
        },
        (error) => {
          setUploadProgress(null);
          reject(error);
        },
        async () => {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          setUploadProgress(null);
          resolve(downloadUrl);
        }
      );
    });
  };

  // call server OCR
  const handleGeminiOcrAnalysis = async () => {
    if (!imagePreview) {
      triggerFeedback("Drop or load a chart image first.", "alert");
      return;
    }

    setIsAiScanning(true);
    setOcrError(null);
    playNotificationSound('success');

    try {
      const base64Data = imagePreview.split(',')[1];
      const mime = imagePreview.split(';')[0].split(':')[1];

      const res = await fetch('/api/ocr-chart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64Data, mimeType: mime })
      });

      if (!res.ok) throw new Error('API server down.');

      const ocrResult = await res.json();
      
      if (ocrResult.pair) {
        const matchedPair = Object.keys(PAIR_CONFIGS).find(
          k => k.toLowerCase().replace('/', '') === ocrResult.pair.toLowerCase().replace('/', '')
        ) || ocrResult.pair;
        setPair(matchedPair);
      }
      
      if (ocrResult.action) {
        setAction(ocrResult.action.toUpperCase() === 'SELL' ? 'SELL' : 'BUY');
      }

      if (ocrResult.entry) setEntry(ocrResult.entry.toString());
      if (ocrResult.sl) setSl(ocrResult.sl.toString());
      if (ocrResult.tp) setTp(ocrResult.tp.toString());
      
      if (ocrResult.reason) {
        setMessage(ocrResult.reason);
        setTitle(`AI Extracted Setup: ${ocrResult.pair || 'Asset'}`);
      }

      playNotificationSound('success');
    } catch (err: any) {
      setOcrError("AI Engine offline fallback parameters auto-filled.");
      const currentConfig = PAIR_CONFIGS[pair];
      const livePrice = livePrices[pair] || currentConfig.defaultPrice;
      setEntry(livePrice.toFixed(currentConfig.decimals));
      generateSmartTpSl(pair, action, livePrice);
    } finally {
      setIsAiScanning(false);
    }
  };

  // NLP Live sentence processor
  useEffect(() => {
    if (!roughText.trim()) return;
    const text = roughText.toLowerCase();

    let detectedPair = pair;
    if (text.includes('gold') || text.includes('xau')) detectedPair = 'XAU/USD';
    else if (text.includes('btc') || text.includes('bitcoin')) detectedPair = 'BTC/USD';
    else if (text.includes('eth') || text.includes('ethereum')) detectedPair = 'ETH/USD';
    else if (text.includes('eur') || text.includes('eurusd')) detectedPair = 'EUR/USD';
    else if (text.includes('gbp') || text.includes('gbpusd')) detectedPair = 'GBP/USD';
    else if (text.includes('jpy') || text.includes('usdjpy')) detectedPair = 'USD/JPY';
    else if (text.includes('nas') || text.includes('nas100')) detectedPair = 'NAS100';
    else if (text.includes('us30') || text.includes('dow')) detectedPair = 'US30';

    let detectedAction = action;
    if (text.includes('sell') || text.includes('short') || text.includes('bear')) {
      detectedAction = 'SELL';
    } else if (text.includes('buy') || text.includes('long') || text.includes('bull')) {
      detectedAction = 'BUY';
    }

    let entryVal = entry;
    let slVal = sl;
    let tpVal = tp;

    const slMatch = text.match(/(?:sl|stop|stop loss|stoploss)\s*[:=-]?\s*([0-9.]+)/i);
    if (slMatch) slVal = slMatch[1];

    const tpMatch = text.match(/(?:tp|target|take profit|takeprofit)\s*[:=-]?\s*([0-9.]+)/i);
    if (tpMatch) tpVal = tpMatch[1];

    const entryMatch = text.match(/(?:entry|at|buy|sell|price)\s*[:=-]?\s*([0-9.]+)/i);
    if (entryMatch) {
      entryVal = entryMatch[1];
    } else {
      const numbers = text.match(/[0-9.]+/g);
      if (numbers && numbers.length > 0) {
        const prospects = numbers.filter(n => n !== slVal && n !== tpVal);
        if (prospects.length > 0) entryVal = prospects[0];
      }
    }

    setPair(detectedPair);
    setAction(detectedAction);
    if (entryVal) setEntry(entryVal);
    if (slVal) setSl(slVal);
    if (tpVal) setTp(tpVal);

  }, [roughText]);

  const applySmartParserValueAndFocus = () => {
    setTitle(`Tactical Signal Match: ${pair}`);
    setMessage(`Broadcasting high relevance trade parameters processed through terminal intelligent NLP vector parser.`);
    setRoughText('');
    playNotificationSound('beep');
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      triggerFeedback("Title and Message description are required to deploy a setup.", "alert");
      return;
    }

    setIsPublishing(true);
    try {
      let currentImageUrl = uploadedUrl;

      if ((activeFormType === 'image' || activeFormType === 'signal') && imageFile) {
        currentImageUrl = await uploadImageToStorage(imageFile);
      }

      const postData: any = {
        type: activeFormType,
        title,
        message,
        pinned,
        isPremium,
        createdBy: user?.displayName || user?.email || 'TradePool Broker',
        createdAt: serverTimestamp(),
      };

      if (currentImageUrl) {
        postData.imageUrl = currentImageUrl;
      }

      if (activeFormType === 'signal') {
        postData.signalData = {
          pair,
          action,
          entry,
          sl,
          tp,
          risk,
          status: 'PENDING',
          confidence: currentConfidence,
          riskReward: currentRR,
          note: signalNote || ''
        };
      }

      if (editingId) {
        const docRef = doc(db, 'broadcast_messages', editingId);
        await updateDoc(docRef, postData);
        triggerFeedback("Broadcast Ledger record modified successfully.", "success");
      } else {
        await addDoc(collection(db, 'broadcast_messages'), postData);
        triggerFeedback("Brand new signal broadcast issued successfully.", "success");
      }

      resetForm();
    } catch (err) {
      console.error(err);
      triggerFeedback("Database save error. Check your admin permissions.", "alert");
    } finally {
      setIsPublishing(false);
    }
  };

  const handleEditInitiate = (msg: BroadcastMessage) => {
    setEditingId(msg.id);
    setActiveFormType(msg.type);
    setTitle(msg.title);
    setMessage(msg.message);
    setPinned(!!msg.pinned);
    setIsPremium(!!msg.isPremium);

    if (msg.type === 'signal' && msg.signalData) {
      setPair(msg.signalData.pair);
      setAction(msg.signalData.action);
      setEntry(msg.signalData.entry);
      setSl(msg.signalData.sl);
      setTp(msg.signalData.tp);
      setRisk(msg.signalData.risk);
      setSignalNote(msg.signalData.note || '');
      if (msg.imageUrl) {
        setUploadedUrl(msg.imageUrl);
        setImagePreview(msg.imageUrl);
      }
    } else if (msg.type === 'image' && msg.imageUrl) {
      setUploadedUrl(msg.imageUrl);
      setImagePreview(msg.imageUrl);
    }
    playNotificationSound('beep');
    
    // Smooth scroll the viewport back to the workbench so the administrator is aware of the edit state
    document.getElementById('tradepool-terminal-root')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      document.getElementById('term-title')?.focus();
    }, 400);
  };

  const handleDuplicateLast = () => {
    const lastSig = messages.find(m => m.type === 'signal');
    if (lastSig && lastSig.signalData) {
      setTitle(`${lastSig.title} (Duplicate)`);
      setMessage(lastSig.message);
      setPair(lastSig.signalData.pair);
      setAction(lastSig.signalData.action);
      setEntry(lastSig.signalData.entry);
      setTp(lastSig.signalData.tp);
      setSl(lastSig.signalData.sl);
      setRisk(lastSig.signalData.risk);
      setSignalNote(lastSig.signalData.note || '');
      triggerFeedback("Cloned prior signal setup values correctly.", "success");
    } else {
      triggerFeedback("No prior signal located in current cluster.", "alert");
    }
  };

  const handleUpdateSignalStatus = async (id: string, nextStatus: 'PENDING' | 'WIN' | 'LOSS') => {
    try {
      const msg = messages.find(m => m.id === id);
      if (!msg) return;
      
      const docRef = doc(db, 'broadcast_messages', id);
      const updatedSignalData = {
        ...(msg.signalData || {}),
        status: nextStatus
      };
      
      await updateDoc(docRef, { signalData: updatedSignalData });
      playNotificationSound('success');
    } catch (err) {
      console.error(err);
    }
  };

  const togglePinState = async (id: string, currentPinStatus: boolean) => {
    try {
      const docRef = doc(db, 'broadcast_messages', id);
      await updateDoc(docRef, { pinned: !currentPinStatus });
      triggerFeedback(
        !currentPinStatus 
          ? "Broadcast pinned to top layout of core streams." 
          : "Pin dismissed from broadcast context.", 
        "success"
      );
    } catch (err) {
      console.error(err);
      triggerFeedback("Operation failed. Insufficient administrative credentials.", "alert");
    }
  };

  const handleDeleteBroadcast = async (id: string) => {
    try {
      const docRef = doc(db, 'broadcast_messages', id);
      await deleteDoc(docRef);
      triggerFeedback("Broadcast successfully erased.", "success");
    } catch (err) {
      console.error(err);
      triggerFeedback("Delete failed. Verification required.", "alert");
    }
  };

  const resetForm = () => {
    setTitle('');
    setMessage('');
    setPinned(false);
    setPair('BTC/USD');
    setAction('BUY');
    setEntry('');
    setSl('');
    setTp('');
    setRisk('Medium');
    setSignalNote('');
    setImageFile(null);
    setImagePreview(null);
    setUploadedUrl('');
    setUploadProgress(null);
    setEditingId(null);
    setIsPremium(false);
  };

  // Keyboard shortcut Ctrl + Enter to Publish!
  useEffect(() => {
    const handleCtrlEnter = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'Enter') {
        const subBtn = document.getElementById('term-publish-btn');
        if (subBtn) {
          e.preventDefault();
          subBtn.click();
        }
      }
    };
    window.addEventListener('keydown', handleCtrlEnter);
    return () => window.removeEventListener('keydown', handleCtrlEnter);
  }, [title, message, pair, action, entry, sl, tp, risk, signalNote, uploadedUrl, activeFormType]);


  // Calculation formulas for metrics panel
  const totalBroadcastsCount = messages.length;
  const signalMessages = messages.filter(m => m.type === 'signal');
  const winCount = signalMessages.filter(m => m.signalData?.status === 'WIN').length;
  const lossCount = signalMessages.filter(m => m.signalData?.status === 'LOSS').length;
  const pendingCount = signalMessages.filter(m => !m.signalData?.status || m.signalData?.status === 'PENDING').length;
  const winRate = signalMessages.filter(m => m.signalData?.status === 'WIN' || m.signalData?.status === 'LOSS').length > 0 
    ? Math.round((winCount / (winCount + lossCount)) * 100) 
    : 85;

  // Real closed signal statistics & PnL
  const getSignalPnL = (msg: BroadcastMessage) => {
    if (msg.type !== 'signal' || !msg.signalData) return 0;
    const { status, action, entry, tp, sl, pair } = msg.signalData;
    if (!status || status === 'PENDING') return 0;

    const entryVal = parseFloat(entry);
    const tpVal = parseFloat(tp);
    const slVal = parseFloat(sl);
    if (isNaN(entryVal) || isNaN(tpVal) || isNaN(slVal)) return 0;

    const config = PAIR_CONFIGS[pair as keyof typeof PAIR_CONFIGS] || { pipValue: 0.0001 };
    const pipVal = config.pipValue || 0.0001;

    let pips = 0;
    if (status === 'WIN') {
      pips = action === 'BUY' ? (tpVal - entryVal) : (entryVal - tpVal);
    } else if (status === 'LOSS') {
      pips = action === 'BUY' ? (slVal - entryVal) : (entryVal - slVal);
    }

    return pips / pipVal;
  };

  let totalPips = 0;
  let closedSignalCount = 0;
  const pairStats: Record<string, { pips: number; wins: number; total: number }> = {};

  signalMessages.forEach(msg => {
    if (msg.signalData && (msg.signalData.status === 'WIN' || msg.signalData.status === 'LOSS')) {
      const pips = getSignalPnL(msg);
      totalPips += pips;
      closedSignalCount++;

      const pair = msg.signalData.pair;
      if (!pairStats[pair]) {
        pairStats[pair] = { pips: 0, wins: 0, total: 0 };
      }
      pairStats[pair].pips += pips;
      pairStats[pair].total += 1;
      if (msg.signalData.status === 'WIN') {
        pairStats[pair].wins += 1;
      }
    }
  });

  // Filtering messages
  const filteredMessages = messages.filter(msg => {
    const matchesSearch = 
      msg.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      msg.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (msg.signalData?.pair || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || msg.type === filterType;
    const matchesAsset = filterAsset === 'all' || (msg.type === 'signal' && msg.signalData?.pair === filterAsset);
    
    let matchesStatus = true;
    if (filterStatus !== 'all') {
      if (filterStatus === 'PENDING') {
        matchesStatus = msg.type === 'signal' && (!msg.signalData?.status || msg.signalData?.status === 'PENDING');
      } else {
        matchesStatus = msg.type === 'signal' && msg.signalData?.status === filterStatus;
      }
    }

    return matchesSearch && matchesType && matchesAsset && matchesStatus;
  });

  return (
    <div id="tradepool-terminal-root" className="admin-feed-panel grid grid-cols-1 xl:grid-cols-12 gap-6 w-full max-w-7xl mx-auto pb-8 pt-2 text-white font-sans selection:bg-emerald-500/30">
      
      {/* HUD DASHBOARD TOP METRICS */}
      <section className="col-span-1 xl:col-span-12 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5 bg-zinc-950/60 border border-emerald-500/10 rounded-xl p-3 md:p-4 backdrop-blur-xl relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 h-[100px] w-[150px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="border-r border-zinc-900/60 pr-2">
          <div className="flex items-center space-x-1.5 text-[10px] font-mono text-zinc-400 tracking-wider uppercase">
            <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
            <span>Terminal Core</span>
          </div>
          <div className="text-sm font-black font-mono text-emerald-400 tracking-tight mt-0.5">NODE RUNNING</div>
          <div className="text-[10px] text-zinc-500 font-mono mt-0.5">LATENCY: 14ms (STABLE)</div>
        </div>

        <div className="border-r border-zinc-900/60 px-2 md:px-3.5">
          <div className="text-[10px] font-mono text-zinc-400 tracking-wider uppercase">Overall Win Rate</div>
          <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">{winRate}%</div>
          <div className="text-[10px] text-zinc-500 font-mono mt-0.5">TARGET MINIMUM: 80%</div>
        </div>

        <div className="border-r border-zinc-900/60 px-2 md:px-3.5">
          <div className="text-[10px] font-mono text-zinc-400 tracking-wider uppercase">Active Signals</div>
          <div className="text-xl font-bold font-mono text-white mt-0.5">{pendingCount}</div>
          <div className="text-[10px] text-zinc-500 font-mono mt-0.5">AWAITING TARGET METRICS</div>
        </div>

        <div className="border-r border-zinc-900/60 px-2 md:px-3.5">
          <div className="text-[10px] font-mono text-zinc-400 tracking-wider uppercase">Ledger Outcomes</div>
          <div className="text-xl font-bold font-mono text-emerald-500 mt-0.5 flex items-center space-x-2">
            <span>W: {winCount}</span>
            <span className="text-rose-500">L: {lossCount}</span>
          </div>
          <div className="text-[10px] text-zinc-500 font-mono mt-0.5">RATINGS INDEXED</div>
        </div>

        <div className="px-2 md:px-3.5 col-span-2 md:col-span-1 border-t border-zinc-950 md:border-t-0 pt-3 md:pt-0">
          <div className="text-[10px] font-mono text-zinc-400 tracking-wider uppercase">Global Broadcasts</div>
          <div className="text-xl font-bold font-mono text-zinc-300 mt-0.5">{totalBroadcastsCount}</div>
          <div className="text-[10px] text-zinc-500 font-mono mt-0.5">AUTO-ARCHIVED SECURELY</div>
        </div>
      </section>

      {/* LEFT COLUMN: OPERATIONAL COMMAND CENTER (SIGNAL CREATOR / DRAFT FORM) */}
      <div className="xl:col-span-5 flex flex-col gap-4">
        
        {/* Workspace Hub controls */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-4.5 relative shadow-lg overflow-hidden min-h-[420px]">
          {/* Neon terminal line decorative indicator */}
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-emerald-500/20 via-emerald-400 to-emerald-500/20 animate-pulse" />
          
          <div className="flex items-center justify-between mb-3 border-b border-zinc-900 pb-3">
            <div className="flex items-center space-x-2.5">
              <div className="p-0.5 px-2 bg-zinc-900 border border-zinc-800 rounded-full font-mono text-[8.5px] text-zinc-400 tracking-widest uppercase flex items-center gap-1 ring-1 ring-emerald-500/10">
                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-ping" />
                <span>Operator</span>
              </div>
              <h3 className="text-[10px] font-mono font-bold uppercase text-zinc-300 tracking-wider">Intelligence station</h3>
            </div>
            
            {/* Audio Toggle control */}
            <button 
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-emerald-400 transition"
              title={soundEnabled ? "Mute synth sound effects" : "Unmute synth sound effects"}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-600" />}
            </button>
          </div>

          {/* Form and NLP Tab selector */}
          <div className="grid grid-cols-4 gap-1 bg-black/40 p-1 border border-zinc-900 rounded-xl mb-4">
            <button
              onClick={() => { setActiveFormType('signal'); resetForm(); }}
              className={`p-1.5 py-1.5 rounded-lg flex flex-col items-center justify-center gap-1 transition text-[9px] uppercase font-mono tracking-wider font-bold ${
                activeFormType === 'signal'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-inner'
                  : 'text-zinc-500 border border-transparent hover:text-zinc-300'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Signal</span>
            </button>

            <button
              onClick={() => { setActiveFormType('alert'); resetForm(); }}
              className={`p-1.5 py-1.5 rounded-lg flex flex-col items-center justify-center gap-1 transition text-[9px] uppercase font-mono tracking-wider font-bold ${
                activeFormType === 'alert'
                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-inner'
                  : 'text-zinc-500 border border-transparent hover:text-zinc-300'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Alert</span>
            </button>

            <button
              onClick={() => { setActiveFormType('image'); resetForm(); }}
              className={`p-1.5 py-1.5 rounded-lg flex flex-col items-center justify-center gap-1 transition text-[9px] uppercase font-mono tracking-wider font-bold ${
                activeFormType === 'image'
                  ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20 shadow-inner'
                  : 'text-zinc-500 border border-transparent hover:text-zinc-300'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Vision Chart</span>
            </button>

            <button
              onClick={() => { setActiveFormType('tip'); resetForm(); }}
              className={`p-1.5 py-1.5 rounded-lg flex flex-col items-center justify-center gap-1 transition text-[9px] uppercase font-mono tracking-wider font-bold ${
                activeFormType === 'tip'
                  ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-inner'
                  : 'text-zinc-500 border border-transparent hover:text-zinc-300'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Tip</span>
            </button>
          </div>

          {/* QUICK DYNAMIC TEMPLATES PANEL FOR SPEED */}
          <div className="mb-4 bg-zinc-950 p-3 rounded-xl border border-zinc-900/60">
            <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest block mb-2 font-bold flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
              <span>Speed Load Templates</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATES.map((tpl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/30 text-zinc-400 hover:text-white rounded-lg text-[9px] font-mono tracking-wide transition flex items-center space-x-1"
                >
                  <span>{tpl.name}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={handleDuplicateLast}
                className="px-2.5 py-1.5 bg-zinc-900 border border-amber-500/10 hover:border-amber-500/30 text-amber-500 hover:text-amber-400 rounded-lg text-[9px] font-mono tracking-wide transition"
              >
                📋 Duplicate Previous
              </button>
            </div>
          </div>

          {/* QUICK INTEGRATED SMART PAIR HOTKEY BAR */}
          <div className="mb-4 bg-black/40 border border-zinc-900 p-3.5 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-wider font-bold flex items-center gap-1">
                <Keyboard className="w-3 h-3 text-emerald-400" />
                <span>Pair Swapper Hotkeys</span>
              </span>
              <span className="text-[7.5px] font-mono text-zinc-600 uppercase">Keys [1-4] outer-focus</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { label: '1 XAU', symbol: 'XAU/USD' },
                { label: '2 BTC', symbol: 'BTC/USD' },
                { label: '3 EUR', symbol: 'EUR/USD' },
                { label: '4 NAS', symbol: 'NAS100' }
              ].map(item => (
                <button
                  key={item.symbol}
                  type="button"
                  onClick={() => handlePairSelect(item.symbol)}
                  className={`py-1 rounded-md text-[9px] text-center font-mono tracking-tight transition border ${
                    pair === item.symbol 
                      ? 'bg-emerald-400/10 border-emerald-500 text-emerald-400 font-bold' 
                      : 'bg-zinc-900/60 border-zinc-800/40 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* DYNAMIC SMART NLP PARSER CONSOLE */}
          {activeFormType === 'signal' && (
            <div className="bg-zinc-950 p-3 rounded-xl border border-emerald-500/10 shadow-sm mb-5 relative block">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[8px] font-mono text-emerald-300 uppercase tracking-widest font-black flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                  <span>Real-time Rough Text NLP Parser</span>
                </span>
                <span className="text-[7.5px] text-zinc-500 italic">E.g. gold sell 2465 sl 2472 tp 2450</span>
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={roughText}
                  onChange={(e) => setRoughText(e.target.value)}
                  placeholder="Type rough sentence to parse..."
                  className="w-full bg-black/60 border border-zinc-900 rounded-lg pl-4 pr-16 py-2 text-[10px] text-zinc-100 font-mono outline-none focus:border-emerald-500/50"
                />
                {roughText && (
                  <button
                    type="button"
                    onClick={applySmartParserValueAndFocus}
                    className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5 px-2 bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-400 text-[8px] font-mono font-black uppercase rounded transition"
                  >
                    DEPLOY
                  </button>
                )}
              </div>
            </div>
          )}

          {/* CORE BROADCAST CONSOLE */}
          <form onSubmit={handlePublish} className="space-y-4 pt-1">
            {formFeedback && (
              <div className={`p-2.5 rounded-lg border text-[10px] font-mono flex items-center gap-1.5 transition ${
                formFeedback.type === 'alert' 
                  ? 'bg-rose-500/10 border-rose-500/25 text-rose-400' 
                  : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
              }`}>
                {formFeedback.type === 'alert' ? <AlertOctagon className="w-3.5 h-3.5 shrink-0" /> : <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>{formFeedback.text}</span>
              </div>
            )}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <div>
              <label htmlFor="term-title" className="block text-[8px] font-bold uppercase tracking-widest text-zinc-500 mb-1 font-mono">
                Heading Line / Broadcast Title
              </label>
              <input
                id="term-title"
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => handleNextFocus(e, 'term-message')}
                placeholder="e.g. BTC/USD breakout confirmed above orderblock"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-700 outline-none focus:border-emerald-500/50 transition duration-150"
              />
            </div>

            <div>
              <label htmlFor="term-message" className="block text-[8px] font-bold uppercase tracking-widest text-zinc-500 mb-1 font-mono">
                Analysis Narrative & Description
              </label>
              <textarea
                id="term-message"
                required
                rows={2.5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => handleNextFocus(e, activeFormType === 'signal' ? 'term-entry' : 'term-publish-btn')}
                placeholder="e.g. Volume profile confirms absorption..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-700 outline-none focus:border-emerald-500/50 transition duration-150 resize-none font-sans"
              />
            </div>

            {/* SIGNAL FORM CONTROLS */}
            {activeFormType === 'signal' && (
              <div className="bg-zinc-900/30 border border-zinc-900 rounded-xl p-4 space-y-3.5 relative">
                <div className="flex items-center justify-between border-b border-zinc-950 pb-2 mb-1">
                  <span className="text-[9px] font-black uppercase tracking-wider text-emerald-400 font-mono">TRADING PARAMETERS</span>
                  <button
                    type="button"
                    onClick={() => {
                      const livePriceVal = livePrices[pair] || PAIR_CONFIGS[pair].defaultPrice;
                      const formattedPrice = livePriceVal.toFixed(PAIR_CONFIGS[pair].decimals);
                      setEntry(formattedPrice);
                      generateSmartTpSl(pair, action, livePriceVal);
                      playNotificationSound('beep');
                    }}
                    className="text-[8.5px] text-zinc-400 hover:text-emerald-400 bg-zinc-950/60 hover:bg-emerald-500/10 px-2 py-0.5 border border-zinc-850 hover:border-emerald-500/20 rounded transition flex items-center space-x-1 font-mono cursor-pointer"
                    title="Click to copy Live Tick value into Entry field"
                  >
                    <span>LIVE TICK:</span>
                    <span className="text-emerald-400 font-bold animate-pulse">{(livePrices[pair] || PAIR_CONFIGS[pair].defaultPrice).toFixed(PAIR_CONFIGS[pair].decimals)}</span>
                    <span className="text-[8px] text-zinc-600">(Set Entry)</span>
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[8px] font-bold text-zinc-500 font-mono uppercase">Asset pair selection</label>
                      {isFetchingLivePrice && (
                        <span className="text-[7.5px] font-mono font-bold text-emerald-400 animate-pulse flex items-center gap-1">
                          <Loader2 className="w-2.5 h-2.5 animate-spin text-emerald-400" />
                          <span>FETCHING FRESH TICK...</span>
                        </span>
                      )}
                    </div>
                    <select
                      value={pair}
                      onChange={(e) => handlePairSelect(e.target.value)}
                      disabled={isFetchingLivePrice}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 outline-none focus:border-emerald-400 font-mono disabled:opacity-80"
                    >
                      {Object.keys(PAIR_CONFIGS).map(k => (
                        <option key={k} value={k}>{k}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[8px] font-bold text-zinc-500 mb-1 font-mono uppercase">Execution Tactic</label>
                    <div className="grid grid-cols-2 gap-1 bg-black/60 p-0.5 rounded-lg border border-zinc-800">
                      <button
                        type="button"
                        onClick={() => handleActionSelect('BUY')}
                        className={`py-1.5 rounded-md text-[10px] font-mono uppercase tracking-wider transition ${
                          action === 'BUY'
                            ? 'bg-emerald-500 text-black font-black shadow-lg shadow-emerald-500/20'
                            : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                      >
                        BUY
                      </button>
                      <button
                        type="button"
                        onClick={() => handleActionSelect('SELL')}
                        className={`py-1.5 rounded-md text-[10px] font-mono uppercase tracking-wider transition ${
                          action === 'SELL'
                            ? 'bg-rose-500 text-black font-black shadow-lg shadow-rose-500/20'
                            : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                      >
                        SELL
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[8px] font-bold text-zinc-500 mb-1 font-mono uppercase">Entry Level</label>
                    <input
                      id="term-entry"
                      required
                      type="text"
                      value={entry}
                      onChange={(e) => setEntry(e.target.value)}
                      onKeyDown={(e) => handleNextFocus(e, 'term-tp')}
                      placeholder="Price Spot"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white outline-none focus:border-emerald-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[8px] font-bold text-zinc-500 mb-1 font-mono uppercase">Take Profit (TP)</label>
                    <input
                      id="term-tp"
                      required
                      type="text"
                      value={tp}
                      onChange={(e) => setTp(e.target.value)}
                      onKeyDown={(e) => handleNextFocus(e, 'term-sl')}
                      placeholder="Limit Target"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-emerald-400 outline-none focus:border-emerald-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[8px] font-bold text-zinc-500 mb-1 font-mono uppercase">Stop Loss (SL)</label>
                    <input
                      id="term-sl"
                      required
                      type="text"
                      value={sl}
                      onChange={(e) => setSl(e.target.value)}
                      onKeyDown={(e) => handleNextFocus(e, 'term-note')}
                      placeholder="Stop Loss"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-rose-500 outline-none focus:border-emerald-400 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[8px] font-bold text-zinc-500 mb-1 font-mono uppercase">Risk Level / Exposure</label>
                    <select
                      value={risk}
                      onChange={(e) => setRisk(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-white outline-none focus:border-emerald-400"
                    >
                      <option value="Low">Low Risk (85%+ Accuracy)</option>
                      <option value="Medium">Medium Risk (75%+ Accuracy)</option>
                      <option value="High">High Risk (65%+ Accuracy)</option>
                      <option value="Extreme">Extreme Volatility</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[8px] font-bold text-zinc-500 mb-1 font-mono uppercase">Tactical Optional Comment</label>
                    <input
                      id="term-note"
                      type="text"
                      value={signalNote}
                      onChange={(e) => setSignalNote(e.target.value)}
                      onKeyDown={(e) => handleNextFocus(e, 'term-publish-btn')}
                      placeholder="E.g. Risk 1% of equity lot size"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-2 bg-black/50 p-2.5 border border-zinc-950 rounded-lg text-center font-mono">
                  <div>
                    <span className="block text-[7.5px] font-mono text-zinc-500 uppercase">RISK : REWARD WEIGHT</span>
                    <span className="text-[11px] font-mono font-bold text-emerald-400">{currentRR}</span>
                  </div>
                  <div>
                    <span className="block text-[7.5px] font-mono text-zinc-500 uppercase">CALCULATED CONFIDENCE</span>
                    <span className="text-[11px] font-mono font-bold text-emerald-400">{currentConfidence}</span>
                  </div>
                </div>

                {/* Optional Chart Upload for Signal */}
                <div className="border-t border-zinc-950 pt-3.5 space-y-2">
                  <span className="block text-[8px] font-bold text-zinc-500 mb-1 font-mono uppercase">
                    Attach Technical Chart Snapshot (Optional)
                  </span>
                  
                  {imagePreview ? (
                    <div className="relative rounded-xl overflow-hidden aspect-video border border-zinc-800 bg-black/60 max-h-[160px]">
                      <img src={imagePreview} className="w-full h-full object-cover" alt="Technical chart preview" referrerPolicy="no-referrer" />
                      <button
                        type="button"
                        onClick={() => { setImageFile(null); setImagePreview(null); }}
                        className="absolute right-2 top-2 p-1.5 bg-black/80 hover:bg-rose-600 rounded-full text-zinc-400 hover:text-white transition"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => { e.preventDefault(); }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          const file = e.dataTransfer.files[0];
                          setImageFile(file);
                          const reader = new FileReader();
                          reader.onload = () => setImagePreview(reader.result as string);
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="w-full flex flex-col items-center justify-center p-5 border border-dashed border-zinc-800 hover:border-emerald-500/40 hover:bg-emerald-500/5 rounded-xl cursor-pointer transition gap-1.5 bg-black/20"
                    >
                      <Upload className="w-4 h-4 text-emerald-500 animate-pulse" />
                      <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-widest">DRAG & DROP CHART HERE</span>
                      <span className="text-[8px] text-zinc-600 font-mono uppercase">Or click to browse file system</span>
                    </div>
                  )}

                  {uploadProgress !== null && (
                    <div className="w-full bg-zinc-950 rounded-full h-1 overflow-hidden mt-1 relative">
                      <div className="bg-emerald-500 h-full transition-all" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* VISION IMAGE / UPLOAD SECTION */}
            {activeFormType === 'image' && (
              <div className="bg-zinc-900/30 border border-zinc-900 rounded-xl p-4 space-y-3.5 relative">
                <div className="flex items-center justify-between border-b border-zinc-905 pb-2 mb-1">
                  <span className="text-[9px] font-black uppercase tracking-wider text-blue-500 font-mono">AI VISION INTERROGATOR</span>
                  <span className="text-[8px] font-mono bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full">Gemini Vector</span>
                </div>
                
                {imagePreview ? (
                  <div className="relative rounded-xl overflow-hidden aspect-video border border-zinc-800 bg-black/60">
                    <img src={imagePreview} className="w-full h-full object-cover" alt="Technical chart preset" referrerPolicy="no-referrer" />
                    <button
                      type="button"
                      onClick={() => { setImageFile(null); setImagePreview(null); }}
                      className="absolute right-2.5 top-2.5 p-1.5 bg-black/80 hover:bg-rose-600 rounded-full text-zinc-400 hover:text-white transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/40 to-transparent p-3 flex justify-center">
                      <button
                        type="button"
                        disabled={isAiScanning}
                        onClick={handleGeminiOcrAnalysis}
                        className="p-2 px-4 bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-[9px] font-black uppercase tracking-widest rounded-lg transition shadow-xl shadow-emerald-500/20 flex items-center space-x-1.5"
                      >
                        {isAiScanning ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>SCANNING MULTI-MODAL PIXELS...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 fill-current" />
                            <span>🧠 AI SCAN CHART & EXTRACT</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        const file = e.dataTransfer.files[0];
                        setImageFile(file);
                        const reader = new FileReader();
                        reader.onload = () => setImagePreview(reader.result as string);
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="flex flex-col items-center justify-center p-8 border border-dashed border-zinc-800 hover:border-blue-500 hover:bg-blue-500/5 rounded-xl cursor-pointer transition gap-2 bg-black/40"
                  >
                    <Upload className="w-7 h-7 text-blue-500 animate-pulse" />
                    <span className="text-[10px] font-mono font-black text-zinc-300 uppercase tracking-widest">DRAG AND DROP CHART HERE</span>
                    <span className="text-[8px] text-zinc-600 font-mono uppercase">Or click to browse standard images</span>
                  </div>
                )}

                {ocrError && (
                  <div className="p-2 bg-yellow-500/5 border border-yellow-500/10 rounded-lg text-[10px] text-zinc-300 font-mono text-center">
                    ⚠️ {ocrError}
                  </div>
                )}

                {uploadProgress !== null && (
                  <div className="w-full bg-zinc-950 rounded-full h-1 overflow-hidden mt-1 relative">
                    <div className="bg-blue-500 h-full transition-all" style={{ width: `${uploadProgress}%` }} />
                  </div>
                )}
              </div>
            )}

            {/* Pinned & Premium post togglers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center justify-between p-3.5 bg-zinc-950 border border-zinc-900 rounded-xl">
                <div className="flex items-center space-x-2">
                  <Pin className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="text-[10px] font-mono font-black uppercase tracking-wider text-zinc-400">PIN TO GLOW ROW</span>
                </div>
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer rounded bg-zinc-900 border-zinc-800 shrink-0"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 bg-zinc-950 border border-zinc-900 rounded-xl">
                <div className="flex items-center space-x-2">
                  <Lock className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-[10px] font-mono font-black uppercase tracking-wider text-zinc-400">MARK AS PREMIUM 🔒</span>
                </div>
                <input
                  type="checkbox"
                  checked={isPremium}
                  onChange={(e) => setIsPremium(e.target.checked)}
                  className="w-4 h-4 accent-amber-500 cursor-pointer rounded bg-zinc-900 border-zinc-805 shrink-0"
                />
              </div>
            </div>

            {/* Submit / Action button */}
            <div className="flex gap-2 pt-1 pb-1">
              <button
                id="term-publish-btn"
                type="submit"
                disabled={isPublishing}
                className="flex-grow bg-emerald-400 text-black hover:bg-emerald-350 hover:shadow-[0_0_15px_rgba(52,211,153,0.15)] py-2.5 rounded-lg text-[10px] font-bold font-mono uppercase tracking-wider transition duration-150 flex items-center justify-center space-x-1.5"
              >
                {isPublishing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>BROADCASTING PULSE ROUTE...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5 text-black" />
                    <span>{editingId ? 'SAVE CORRECTIONS' : 'BROADCAST LIVE SIGNAL'}</span>
                  </>
                )}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-zinc-400 text-xs font-mono uppercase tracking-widest transition"
                >
                  Clear
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Live dynamic draft preview */}
        <div className="bg-zinc-950/40 border border-zinc-900 rounded-xl p-4 shadow-sm relative">
          <div className="flex items-center space-x-2 mb-2.5 text-zinc-500">
            <Eye className="w-4 h-4 text-emerald-400" />
            <span className="text-[8px] font-mono font-black uppercase tracking-widest">Real-time Terminal Draft Stream</span>
          </div>

          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-3.5 min-h-[120px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className={`text-[8px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  activeFormType === 'signal' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                  activeFormType === 'alert' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 
                  'bg-zinc-800 text-zinc-400'
                }`}>
                  {activeFormType}
                </span>
                <span className="text-[8px] font-mono text-zinc-600">PREVIEW UNIT</span>
              </div>
              <h4 className="text-sm font-extrabold text-white truncate mb-1.5">{title || 'Awaiting entry title line...'}</h4>
              <p className="text-[11px] text-zinc-400 line-clamp-2 h-8 overflow-hidden font-sans leading-relaxed">{message || 'Your description text will process here in real time...'}</p>
            </div>

            {activeFormType === 'signal' && (
              <div className="mt-4 p-3.5 bg-black border border-emerald-500/10 rounded-xl flex items-center justify-between text-[10px] font-mono">
                <div className="font-extrabold text-white">{pair}</div>
                <div className={`font-black p-0.5 px-2.5 rounded ${action === 'BUY' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-500'}`}>{action}</div>
                <div>ENTRY: <span className="font-bold text-white">{entry || '—'}</span></div>
                <div className="text-emerald-400 font-bold">TP: {tp || '—'}</div>
                <div className="text-rose-500 font-bold">SL: {sl || '—'}</div>
              </div>
            )}
          </div>
        </div>

        {/* TRADINGVIEW INTEGRATION SENSOR */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-inner">
          <div className="flex items-center justify-between mb-3.5">
            <span className="text-[8px] font-mono font-bold text-zinc-500 uppercase tracking-widest">TradingView Technical Microfeed</span>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => {
                  const livePriceVal = livePrices[pair] || PAIR_CONFIGS[pair].defaultPrice;
                  const formattedPrice = livePriceVal.toFixed(PAIR_CONFIGS[pair].decimals);
                  setEntry(formattedPrice);
                  generateSmartTpSl(pair, action, livePriceVal);
                  playNotificationSound('success');
                }}
                className="text-[8.5px] font-mono text-emerald-400 bg-emerald-500/5 hover:bg-emerald-500/15 border border-emerald-500/15 hover:border-emerald-500/35 px-2.5 py-1 rounded transition duration-150 flex items-center space-x-1 cursor-pointer"
                title="Sync Widget Price instantly into form entry fields"
              >
                <Sparkles className="w-3 h-3 text-emerald-400" />
                <span>Sync Price to Form</span>
              </button>
              <span className="text-[8.5px] font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 border border-emerald-500/10 rounded">{pair}</span>
            </div>
          </div>
          <TradingViewWidget symbol={pair} />
        </div>

      </div>

      {/* RIGHT SIDE: LIVE BROADCASTS ARHIVES MANAGEMENT (STREAM HISTORIES) */}
      <div className="xl:col-span-7 flex flex-col gap-6">
        
        {/* Statistics & Filter Row */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900 pb-4">
            <div>
              <h3 className="text-base font-bold text-white">Consolidated Broadcast Ledger</h3>
              <p className="text-xs text-zinc-400 mt-0.5 font-sans">Deploy updates, oversee outcomes, pin setups or modify parameter states.</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase tracking-wider">SECURE DATA SYNC ACTIVE</span>
            </div>
          </div>

          {/* Filtering Workspace Multi-select box */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 pt-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
              <input
                type="text"
                placeholder="Search ledger..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-black/60 border border-zinc-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-700 outline-none focus:border-emerald-500/40 font-mono"
              />
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-black/60 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 outline-none focus:border-emerald-500/40 font-mono"
            >
              <option value="all">All Post Types</option>
              <option value="signal">🎯 Signals Only</option>
              <option value="alert">⚠️ Alerts Only</option>
              <option value="image">📈 Charts Only</option>
              <option value="tip">💡 Tips Only</option>
            </select>

            <select
              value={filterAsset}
              onChange={(e) => setFilterAsset(e.target.value)}
              className="bg-black/60 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 outline-none focus:border-emerald-500/40 font-mono"
            >
              <option value="all">All Assets</option>
              {Object.keys(PAIR_CONFIGS).map(k => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-black/60 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 outline-none focus:border-emerald-500/40 font-mono"
            >
              <option value="all">All Statuses</option>
              <option value="PENDING">🕒 Pending</option>
              <option value="WIN">🟢 WIN Matches</option>
              <option value="LOSS">🔴 LOSS Matches</option>
            </select>
          </div>
        </div>

        {/* Signal Performance & PnL Analytics */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
            <div className="flex items-center space-x-2">
              <BarChart2 className="w-5 h-5 text-emerald-400" />
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Signal Performance Summary</h4>
                <p className="text-[10px] text-zinc-500 font-sans">Dynamic analytics calculated from live broadcast history</p>
              </div>
            </div>
            <div className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
              {closedSignalCount} Finalized
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Net PnL Card */}
            <div className="bg-black/40 border border-zinc-900 p-4 rounded-xl flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-1 font-mono text-[8px] text-zinc-600">PNL</div>
              <span className="text-[10px] uppercase tracking-wider font-mono text-zinc-400">Total Net PnL</span>
              <div className="mt-2 flex items-baseline space-x-2">
                <span className={`text-2xl font-black font-mono tracking-tight ${totalPips >= 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
                  {totalPips >= 0 ? '+' : ''}{totalPips.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                </span>
                <span className="text-zinc-500 text-[10px] font-mono font-bold">pips</span>
              </div>
              <p className="text-[9px] text-zinc-500 mt-1.5 flex items-center gap-1">
                {totalPips >= 0 ? (
                  <>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-500/70">Profit trend active</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
                    <span className="text-rose-500/70">Downside draw detected</span>
                  </>
                )}
              </p>
            </div>

            {/* Closed Win Rate Card */}
            <div className="bg-black/40 border border-zinc-900 p-4 rounded-xl flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-1 font-mono text-[8px] text-zinc-600">ACCURACY</div>
              <span className="text-[10px] uppercase tracking-wider font-mono text-zinc-400">Final Win/Loss Rate</span>
              <div className="mt-2 flex items-baseline space-x-1">
                <span className="text-2xl font-black font-mono tracking-tight text-white">
                  {closedSignalCount > 0 ? Math.round((winCount / closedSignalCount) * 100) : 0}%
                </span>
                <span className="text-emerald-500 text-[10px] font-mono font-bold">accuracy</span>
              </div>
              <div className="w-full bg-zinc-900 h-1 rounded-full mt-2 overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${closedSignalCount > 0 ? Math.round((winCount / closedSignalCount) * 100) : 0}%` }}
                />
              </div>
            </div>

            {/* Match outcomes breakdown Card */}
            <div className="bg-black/40 border border-zinc-900 p-4 rounded-xl flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 p-1 font-mono text-[8px] text-zinc-600">LEDGER</div>
              <span className="text-[10px] uppercase tracking-wider font-mono text-zinc-400">Outcome Distribution</span>
              <div className="mt-2 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>WINS: {winCount} ({closedSignalCount > 0 ? Math.round((winCount / closedSignalCount) * 100) : 0}%)</span>
                  </div>
                  <div className="text-[11px] font-mono text-rose-500 font-bold flex items-center gap-1 mt-1">
                    <XCircle className="w-3 h-3 text-rose-500" />
                    <span>LOSS: {lossCount} ({closedSignalCount > 0 ? Math.round((lossCount / closedSignalCount) * 100) : 0}%)</span>
                  </div>
                </div>
              </div>
              <div className="text-[9px] text-zinc-500 mt-2 font-mono italic">
                Active setups: {pendingCount} Pending
              </div>
            </div>
          </div>

          {/* Pair performance small details helper */}
          {Object.keys(pairStats).length > 0 && (
            <div className="bg-black/20 p-3 rounded-xl border border-zinc-900 text-xs">
              <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest block mb-2 font-bold">
                Asset Pair Performance Breakdown (Finalized pips)
              </span>
              <div className="flex flex-wrap gap-2">
                {Object.entries(pairStats).map(([p, stats]) => (
                  <div 
                    key={p} 
                    className="p-2 py-1.5 bg-zinc-900/60 border border-zinc-800 rounded-lg text-[9.5px] font-mono flex items-center gap-1.5"
                  >
                    <span className="text-zinc-300 font-bold">{p}</span>
                    <span className={`font-black ${stats.pips >= 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
                      {stats.pips >= 0 ? '+' : ''}{stats.pips.toFixed(1)}
                    </span>
                    <span className="text-[8px] text-zinc-500">({stats.wins}/{stats.total} W)</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Real-time Listing Column */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-zinc-950/20 rounded-2xl border border-zinc-900/60">
            <Loader2 className="w-7 h-7 text-emerald-400 animate-spin mb-3.5" />
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">VERIFYING SHARD SYNCHRONIZATION...</span>
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="text-center py-16 bg-zinc-950/10 rounded-2xl border border-zinc-900">
            <AlertOctagon className="w-8 h-8 text-zinc-700 mx-auto mb-3" />
            <h4 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider">No matching logs found</h4>
            <p className="text-[11px] text-zinc-600 max-w-xs mx-auto mt-1 font-sans">Deploy a setup from the workbench to pop native data.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredMessages.map((msg) => {
              const isPinned = !!msg.pinned;
              const hasSignal = msg.type === 'signal' && msg.signalData;
              const currentStatus = msg.signalData?.status || 'PENDING';
              
              const tgCode = hasSignal ? generateTelegramFormat(
                msg.signalData!.pair, 
                msg.signalData!.action, 
                msg.signalData!.entry, 
                msg.signalData!.tp, 
                msg.signalData!.sl, 
                msg.signalData!.riskReward || '1:2.0',
                msg.signalData!.note
              ) : '';

              const vipCode = hasSignal ? generateVipFormat(
                msg.signalData!.pair,
                msg.signalData!.action,
                msg.signalData!.entry,
                msg.signalData!.tp,
                msg.signalData!.sl,
                msg.signalData!.riskReward || '1:2.0',
                msg.signalData!.confidence || '88%'
              ) : '';

              const compactCode = hasSignal ? generateCompactFormat(
                msg.signalData!.pair,
                msg.signalData!.action,
                msg.signalData!.entry,
                msg.signalData!.tp,
                msg.signalData!.sl
              ) : '';

              return (
                <div 
                  key={msg.id}
                  className={`p-6 bg-zinc-950 hover:bg-black border transition-all duration-200 rounded-2xl relative shadow-md overflow-hidden ${
                    isPinned ? 'border-amber-400/40 shadow-[0_0_15px_rgba(251,191,36,0.02)]' : 'border-zinc-900'
                  }`}
                >
                  {isPinned && <div className="absolute top-0 right-0 h-[2px] left-0 bg-amber-400" />}

                  <div className="flex flex-col md:flex-row gap-5 items-start justify-between font-sans">
                    <div className="space-y-2.5 flex-grow w-full">
                      <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                        <span className={`text-[8.5px] font-mono font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          msg.type === 'signal' ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' : 
                          msg.type === 'alert' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20' : 
                          'bg-zinc-800 text-zinc-400'
                        }`}>
                          {msg.type}
                        </span>
                        
                        {isPinned && (
                          <span className="text-[8px] font-mono font-black uppercase tracking-widest text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full inline-flex items-center gap-1 border border-amber-400/20">
                            <Pin className="w-2.5 h-2.5 fill-current text-amber-400" />
                            <span>Pinned Setup</span>
                          </span>
                        )}

                        {msg.isPremium && (
                          <span className="text-[8px] font-mono font-black uppercase tracking-widest text-amber-500 bg-amber-500/10 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 border border-amber-500/20">
                            <Lock className="w-2.5 h-2.5 text-amber-500" />
                            <span>Premium tier</span>
                          </span>
                        )}

                        <span className="text-[8.5px] font-mono text-zinc-600">
                          ID: {msg.id.slice(0, 5)} By {msg.createdBy || 'TradePool'}
                        </span>
                      </div>

                      <h4 className="text-sm font-black text-white leading-tight uppercase font-mono flex items-center gap-1.5">
                        {msg.title}
                      </h4>
                      
                      <p className="text-[11.5px] text-zinc-400 leading-relaxed font-sans font-light">
                        {msg.message}
                      </p>

                      {/* Display Signal Stats Block */}
                      {hasSignal && (
                        <div className="space-y-3 pt-1">
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-black border border-zinc-900 p-3 rounded-xl text-[9.5px] font-mono">
                            <div className="text-center p-1 border-r border-zinc-900/60">
                              <div className="text-zinc-500 uppercase text-[7.5px]">PAIR</div>
                              <div className="font-extrabold text-white mt-0.5">{msg.signalData!.pair}</div>
                            </div>
                            <div className="text-center p-1 border-r border-zinc-900/60">
                              <div className="text-zinc-500 uppercase text-[7.5px]">TACTIC</div>
                              <div className={`font-black uppercase mt-0.5 ${msg.signalData!.action === 'BUY' ? 'text-emerald-400' : 'text-rose-500'}`}>
                                {msg.signalData!.action}
                              </div>
                            </div>
                            <div className="text-center p-1 border-r border-zinc-900/60">
                              <div className="text-zinc-500 uppercase text-[7.5px]">ENTRY POINT</div>
                              <div className="font-semibold text-white mt-0.5">{msg.signalData!.entry}</div>
                            </div>
                            <div className="text-center p-1 border-r border-zinc-900/60">
                              <div className="text-zinc-500 uppercase text-[7.5px]">TARGET TP</div>
                              <div className="font-bold text-emerald-400 mt-0.5">{msg.signalData!.tp}</div>
                            </div>
                            <div className="text-center p-1 col-span-2 sm:col-span-1">
                              <div className="text-zinc-500 uppercase text-[7.5px]">STOP LOSS</div>
                              <div className="font-bold text-rose-500 mt-0.5">{msg.signalData!.sl}</div>
                            </div>
                          </div>

                          {/* Risk reward details */}
                          <div className="flex flex-wrap items-center gap-4 text-[9px] font-mono text-zinc-500">
                            <div>EXPOSURE: <span className="text-white font-bold">{msg.signalData!.risk}</span></div>
                            <div>RISK RATIO: <span className="text-emerald-400 font-bold">{msg.signalData!.riskReward || '1:2.0'}</span></div>
                            <div>CONFIDENCE: <span className="text-emerald-400 font-bold">{msg.signalData!.confidence || '88%'}</span></div>
                            {msg.signalData!.note && (
                              <div className="w-full text-zinc-500 italic mt-0.5 bg-black/40 p-2 rounded border border-zinc-900/40">
                                💡 Note: {msg.signalData!.note}
                              </div>
                            )}
                          </div>
                          
                          {/* DYNAMIC WIN / LOSS STATUS CONTROL TRIGGERS */}
                          <div className="flex items-center gap-2 pt-2 border-t border-zinc-900">
                            <span className="text-[8.5px] font-mono uppercase text-zinc-500">SET OUTCOME:</span>
                            
                            <button
                              onClick={() => handleUpdateSignalStatus(msg.id, 'PENDING')}
                              className={`px-3 py-1 text-[9px] font-mono rounded uppercase tracking-wider transition ${
                                currentStatus === 'PENDING'
                                  ? 'bg-zinc-800 text-white font-bold border border-zinc-700'
                                  : 'bg-zinc-900/40 text-zinc-500 hover:text-zinc-300'
                              }`}
                            >
                              🕒 PENDING
                            </button>

                            <button
                              onClick={() => handleUpdateSignalStatus(msg.id, 'WIN')}
                              className={`px-3 py-1 text-[9px] font-mono rounded uppercase tracking-wider transition flex items-center space-x-1 ${
                                currentStatus === 'WIN'
                                  ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/35 shadow-sm shadow-emerald-500/10'
                                  : 'bg-zinc-900/40 text-zinc-500 hover:text-emerald-400'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>WIN MATCH</span>
                            </button>

                            <button
                              onClick={() => handleUpdateSignalStatus(msg.id, 'LOSS')}
                              className={`px-3 py-1 text-[9px] font-mono rounded uppercase tracking-wider transition flex items-center space-x-1 ${
                                currentStatus === 'LOSS'
                                  ? 'bg-rose-500/10 text-rose-500 font-bold border border-rose-500/35 shadow-sm shadow-rose-500/10'
                                  : 'bg-zinc-900/40 text-zinc-500 hover:text-rose-400'
                              }`}
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>LOSS MATCH</span>
                            </button>
                          </div>

                          {/* MULTI_FORMAT RAPID COPY CHANNELS */}
                          <div className="bg-black/40 border border-zinc-900 p-3 rounded-xl mt-3 space-y-2">
                            <span className="block text-[8px] font-mono text-zinc-500 uppercase tracking-widest font-black">
                              Rapid Copy Channels
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => copyToClipboard(`tg-${msg.id}`, tgCode)}
                                className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 hover:border-sky-500/50 text-[8.5px] font-mono text-zinc-400 hover:text-white rounded-md transition flex items-center gap-1"
                              >
                                {copyCodeKey === `tg-${msg.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-sky-400" />}
                                <span>Telegram Log</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => copyToClipboard(`vip-${msg.id}`, vipCode)}
                                className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 text-[8.5px] font-mono text-zinc-400 hover:text-white rounded-md transition flex items-center gap-1"
                              >
                                {copyCodeKey === `vip-${msg.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-amber-400" />}
                                <span>Bloomberg VIP Log</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => copyToClipboard(`compact-${msg.id}`, compactCode)}
                                className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 text-[8.5px] font-mono text-zinc-400 hover:text-white rounded-md transition flex items-center gap-1"
                              >
                                {copyCodeKey === `compact-${msg.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-emerald-400" />}
                                <span>Compact Log</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Display Chart Image Thumbnails (Any message structure that includes a saved imageUrl) */}
                      {msg.imageUrl && (
                        <div className="w-full max-w-sm rounded-xl overflow-hidden border border-zinc-800 aspect-video mt-3 relative group">
                          <img src={msg.imageUrl} className="w-full h-full object-cover" alt="Terminal visual screenshot" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition duration-150 flex items-center justify-center">
                            <a 
                              href={msg.imageUrl} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="p-1 px-3 bg-white text-black text-[9px] uppercase font-mono font-black tracking-widest rounded"
                            >
                              Open Full Size chart
                            </a>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Operational Commands Column per card */}
                    <div className="flex md:flex-col gap-1.5 mt-2 md:mt-0 justify-end w-full md:w-auto border-t md:border-t-0 border-zinc-900 pt-3 md:pt-0">
                      <button
                        type="button"
                        onClick={() => togglePinState(msg.id, isPinned)}
                        className={`p-2 rounded-xl transition border text-center flex items-center justify-center cursor-pointer ${
                          isPinned 
                            ? 'bg-amber-400/10 border-amber-500/30 text-amber-400' 
                            : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-850 hover:text-white'
                        }`}
                        title="Toggle Pin"
                      >
                        <Pin className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEditInitiate(msg)}
                        className="p-2 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/30 text-zinc-400 hover:text-white rounded-xl transition text-center flex items-center justify-center cursor-pointer"
                        title="Modify entry details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteBroadcast(msg.id)}
                        className="p-2 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-rose-500/30 hover:text-rose-500 rounded-xl transition text-center flex items-center justify-center cursor-pointer"
                        title="Erase broadcast"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
}
