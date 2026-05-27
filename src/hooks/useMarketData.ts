import React, { useState, useEffect, useRef, createContext, useContext, ReactNode } from 'react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS } from '../constants';

export interface MarketItem {
  pair: string;
  price: string;
  change: string;
  up: boolean;
}

export interface MarketStatus {
  crypto: 'connecting' | 'connected' | 'error';
  fiat: 'idle' | 'fetching' | 'success' | 'error' | 'fallback';
  lastError?: string;
}

const INITIAL_DATA: MarketItem[] = [
  { pair: "BTC/USD", price: "64,280.00", change: "+0.00%", up: true },
  { pair: "GBP/USD", price: "1.26540", change: "+0.00%", up: true },
  { pair: "DXY", price: "104.38", change: "+0.00%", up: false },
  { pair: "ETH/USD", price: "3,140.00", change: "+0.00%", up: true },
  { pair: "XAU/USD", price: "2,318.40", change: "+0.00%", up: true },
  { pair: "EUR/USD", price: "1.08470", change: "+0.00%", up: false },
  { pair: "USD/JPY", price: "156.450", change: "+0.00%", up: true },
  { pair: "NAS100", price: "18,450", change: "+0.00%", up: true },
  { pair: "US30", price: "39,540", change: "+0.00%", up: true }
];

interface MarketDataContextType {
  marketData: MarketItem[];
  apiStatus: MarketStatus;
}

const MarketDataContext = createContext<MarketDataContextType | null>(null);

export function MarketDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<MarketItem[]>(INITIAL_DATA);
  const [status, setStatus] = useState<MarketStatus>({
    crypto: 'connecting',
    fiat: 'idle'
  });

  const fcsSucceededRef = useRef(false);

  useEffect(() => {
    let fcsApiKey = '';
    let ws: WebSocket | null = null;
    let wsConnectTimer: any = null;
    let wsReattempts = 0;
    let isUnmounted = false;

    // 1. WebSocket for real-time prices from Binance (BTC & ETH)
    const BINANCE_PAIRS = {
      'BTC/USD': 'BTCUSDT',
      'ETH/USD': 'ETHUSDT'
    };

    const connectCryptoWs = () => {
      if (isUnmounted) return;

      if (ws) {
        try { ws.close(); } catch (e) {}
      }

      setStatus(prev => ({ ...prev, crypto: 'connecting' }));
      const streams = Object.values(BINANCE_PAIRS).map(p => `${p.toLowerCase()}@ticker`).join('/');
      
      try {
        ws = new WebSocket(`wss://stream.binance.com:9443/ws/${streams}`);

        ws.onopen = () => {
          if (isUnmounted) return;
          setStatus(prev => ({ ...prev, crypto: 'connected', lastError: undefined }));
          wsReattempts = 0;
        };

        ws.onmessage = (event) => {
          if (isUnmounted) return;
          try {
            const msg = JSON.parse(event.data);
            const symbol = msg.s; // e.g. BTCUSDT
            const lastPrice = parseFloat(msg.c).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            });
            const priceChangePercent = parseFloat(msg.P).toFixed(2);
            const isUp = parseFloat(msg.P) >= 0;

            setData(prev => prev.map(item => {
              const entry = Object.entries(BINANCE_PAIRS).find(([_, v]) => v === symbol);
              if (entry && item.pair === entry[0]) {
                return {
                  ...item,
                  price: lastPrice,
                  change: `${isUp ? '+' : ''}${priceChangePercent}%`,
                  up: isUp
                };
              }
              return item;
            }));
          } catch (e) {
            console.warn('Error parsing Binance WS message:', e);
          }
        };

        ws.onerror = (err) => {
          if (isUnmounted) return;
          console.warn('Binance WS error encountered:', err);
          setStatus(prev => ({ ...prev, crypto: 'error', lastError: 'Binance ws error' }));
        };

        ws.onclose = () => {
          if (isUnmounted) return;
          setStatus(prev => ({ ...prev, crypto: 'error' }));
          
          // Retry reconnection with backoff
          clearTimeout(wsConnectTimer);
          wsConnectTimer = setTimeout(() => {
            wsReattempts++;
            if (wsReattempts < 15) {
              connectCryptoWs();
            }
          }, Math.min(1000 * Math.pow(1.5, wsReattempts), 45000));
        };
      } catch (err: any) {
        console.warn('Binance WS connection failed to construct:', err);
        setStatus(prev => ({ ...prev, crypto: 'error', lastError: err.message || 'WS initialization failed' }));
      }
    };

    connectCryptoWs();

    // 2. HTTP Pull for Forex/Metals/Indices from FCS API (via Server Proxy)
    const fetchFcsPrices = async (keyToUse: string) => {
      if (isUnmounted) return;
      setStatus(prev => ({ ...prev, fiat: fcsSucceededRef.current ? 'fetching' : 'idle' }));

      let gotForex = false;
      let gotIndices = false;
      let apiMessage = '';

      // Fetch Forex & Metals via Server Proxy
      try {
        const forexRes = await fetch(`/api/fcs/latest?symbol=EUR/USD,GBP/USD,USD/JPY,XAU/USD&access_key=${keyToUse || ''}&type=forex`);
        if (forexRes.ok) {
          const contentType = forexRes.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const resJson = await forexRes.json();
            if (resJson.status && resJson.response) {
              updateFcsItems(resJson.response);
              gotForex = true;
            } else {
              apiMessage = resJson.msg || resJson.message || 'Empty or error status from FCS Forex';
              console.warn('FCS Forex response issue:', resJson);
            }
          } else {
            apiMessage = 'CORS proxy returned non-JSON payload for Forex';
            console.warn('FCS Forex response is not JSON:', await forexRes.text());
          }
        } else {
          apiMessage = `Proxy Forex HTTP error: ${forexRes.status}`;
        }
      } catch (e: any) {
        console.warn('FCS Forex fetch failed:', e);
        apiMessage = e.message || 'CORS Proxy Forex connection failure';
      }

      // Fetch Stock Indices via Server Proxy
      try {
        const indicesRes = await fetch(`/api/fcs/latest?symbol=US30,NAS100&access_key=${keyToUse || ''}&type=indices`);
        if (indicesRes.ok) {
          const contentType = indicesRes.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const resJson = await indicesRes.json();
            if (resJson.status && resJson.response) {
              updateFcsItems(resJson.response);
              gotIndices = true;
            } else {
              if (!apiMessage) apiMessage = resJson.msg || resJson.message || 'Error status from FCS Indices';
              console.warn('FCS Indices response issue:', resJson);
            }
          } else {
            if (!apiMessage) apiMessage = 'CORS proxy returned non-JSON payload for Indices';
            console.warn('FCS Indices response is not JSON:', await indicesRes.text());
          }
        } else {
          if (!apiMessage) apiMessage = `Proxy Indices HTTP error: ${indicesRes.status}`;
        }
      } catch (e: any) {
        console.warn('FCS Indices fetch failed:', e);
        if (!apiMessage) apiMessage = e.message || 'CORS Proxy Indices connection failure';
      }

      if (isUnmounted) return;

      if (gotForex || gotIndices) {
        fcsSucceededRef.current = true;
        setStatus(prev => ({
          ...prev,
          fiat: 'success',
          lastError: undefined
        }));
      } else {
        setStatus(prev => ({
          ...prev,
          fiat: fcsSucceededRef.current ? 'success' : 'fallback', // fall back if never succeeded, or keep stale success
          lastError: apiMessage
        }));
      }
    };

    const updateFcsItems = (fcsItems: any[]) => {
      setData(prev => prev.map(item => {
        const fcsMatch = fcsItems.find(f => {
          const fcsSym = f.s ? f.s.toUpperCase().replace(/\s/g, '').replace('/', '') : '';
          const itemSym = item.pair.toUpperCase().replace(/\s/g, '').replace('/', '');
          return fcsSym === itemSym;
        });

        if (fcsMatch) {
          const rawPrice = parseFloat(fcsMatch.c || fcsMatch.price || '0');
          if (!isNaN(rawPrice) && rawPrice > 0) {
            const isForex = item.pair.includes('/');
            const isJPY = item.pair.includes('JPY');
            const isGold = item.pair === 'XAU/USD';
            
            let dec = 2;
            if (isGold) dec = 2;
            else if (isForex) dec = isJPY ? 3 : 5;
            else dec = 0; // indices like NAS100/US30

            const formattedPrice = rawPrice.toLocaleString(undefined, {
              minimumFractionDigits: dec,
              maximumFractionDigits: dec
            });
            const changePercentStr = fcsMatch.cp || fcsMatch.change_percent || '0';
            const changePercent = parseFloat(changePercentStr.replace('%', ''));
            const isUp = changePercent >= 0;

            return {
              ...item,
              price: formattedPrice,
              change: `${isUp ? '+' : ''}${changePercent.toFixed(2)}%`,
              up: isUp
            };
          }
        }
        return item;
      }));
    };

    // Fetch live session settings for FCS API key
    const loadSettings = async () => {
      try {
        const live = await storage.getSettings(STORAGE_KEYS.LIVE_SESSION);
        if (live && live.fcsApiKey) {
          fcsApiKey = live.fcsApiKey;
        }
      } catch (err) {
        console.warn('Failed to load api settings:', err);
      }
      if (!isUnmounted) {
        fetchFcsPrices(fcsApiKey);
      }
    };

    loadSettings();

    // Fetch FCS prices periodically (every 30 seconds)
    const fcsInterval = setInterval(() => {
      fetchFcsPrices(fcsApiKey);
    }, 30000);

    // Fallback/Simulation for tickers if API is down or inactive
    const fallbackInterval = setInterval(() => {
      if (isUnmounted) return;
      setData(prev => prev.map(item => {
        const isBinance = item.pair === 'BTC/USD' || item.pair === 'ETH/USD';
        const isFcsSymbol = ['GBP/USD', 'EUR/USD', 'USD/JPY', 'XAU/USD', 'NAS100', 'US30'].includes(item.pair);
        
        // Simulating the change elegantly if we fall back or if it's the DXY dollar index
        if (item.pair === 'DXY' || (isFcsSymbol && !fcsSucceededRef.current)) {
          const currentPrice = parseFloat(item.price.replace(/,/g, ''));
          const volatility = item.pair === 'DXY' ? 0.005 : (item.pair.includes('USD') ? 0.0002 : (item.pair.includes('/') ? 0.02 : 1.5));
          const change = (Math.random() - 0.5) * volatility;
          const newPrice = currentPrice + change;
          const initialPrice = item.pair === 'DXY' ? 104.38 : currentPrice;
          const totalChangePercent = ((newPrice - initialPrice) / initialPrice * 100).toFixed(2);
          
          let dec = 2;
          if (item.pair.includes('JPY')) dec = 3;
          else if (item.pair.includes('/')) dec = 5;
          else if (item.pair === 'DXY') dec = 2;
          else dec = 0;

          return {
            ...item,
            price: newPrice.toLocaleString(undefined, { 
              minimumFractionDigits: dec, 
              maximumFractionDigits: dec 
            }),
            change: `${parseFloat(totalChangePercent) >= 0 ? '+' : ''}${totalChangePercent}%`,
            up: parseFloat(totalChangePercent) >= 0
          };
        }
        return item;
      }));
    }, 6000);

    return () => {
      isUnmounted = true;
      if (ws) {
        try { ws.close(); } catch (e) {}
      }
      clearTimeout(wsConnectTimer);
      clearInterval(fcsInterval);
      clearInterval(fallbackInterval);
    };
  }, []);

  return React.createElement(
    MarketDataContext.Provider,
    { value: { marketData: data, apiStatus: status } },
    children
  );
}

export function useMarketData() {
  const context = useContext(MarketDataContext);
  if (!context) {
    // Gracefully fallback to standard local initialization behavior if used outside Provider (e.g., storybook, tests)
    return { 
      marketData: INITIAL_DATA, 
      apiStatus: { crypto: 'connecting', fiat: 'idle' } as MarketStatus 
    };
  }
  return context;
}

