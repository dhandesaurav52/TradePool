import { useState, useEffect } from 'react';

export interface MarketItem {
  pair: string;
  price: string;
  change: string;
  up: boolean;
}

const BINANCE_PAIRS = {
  'BTC/USD': 'BTCUSDT',
  'ETH/USD': 'ETHUSDT',
  'GBP/USD': 'GBPUSDT',
  'EUR/USD': 'EURUSDT',
  'SOL/USD': 'SOLUSDT',
  'XAU/USD': 'PAXGUSDT'
};

const INITIAL_DATA: MarketItem[] = [
  { pair: "BTC/USD", price: "64,280", change: "+0.00%", up: true },
  { pair: "GBP/USD", price: "1.2654", change: "+0.00%", up: true },
  { pair: "DXY", price: "104.38", change: "+0.00%", up: false },
  { pair: "ETH/USD", price: "3,140", change: "+0.00%", up: true },
  { pair: "XAU/USD", price: "2,318.40", change: "+0.00%", up: true },
  { pair: "EUR/USD", price: "1.0847", change: "+0.00%", up: false },
];

export function useMarketData() {
  const [data, setData] = useState<MarketItem[]>(INITIAL_DATA);

  useEffect(() => {
    // 1. WebSocket for real-time prices from Binance
    const streams = Object.values(BINANCE_PAIRS).map(p => `${p.toLowerCase()}@ticker`).join('/');
    const ws = new WebSocket(`wss://stream.binance.com:9443/ws/${streams}`);

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      const symbol = msg.s; // e.g. BTCUSDT
      const lastPrice = parseFloat(msg.c).toLocaleString(undefined, {
        minimumFractionDigits: symbol.includes('USD') && !symbol.includes('BTC') ? 4 : 2,
        maximumFractionDigits: symbol.includes('USD') && !symbol.includes('BTC') ? 4 : 2
      });
      const priceChangePercent = parseFloat(msg.P).toFixed(2);
      const isUp = parseFloat(msg.P) >= 0;

      setData(prev => prev.map(item => {
        // Map Binance symbol back to our pair name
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
    };

    // 2. Fallback / Additional data (DXY) - simulating slightly for items not on Binance spot
    const interval = setInterval(() => {
      setData(prev => prev.map(item => {
        const binanceKeys = Object.keys(BINANCE_PAIRS);
        if (!binanceKeys.includes(item.pair)) {
          const currentPrice = parseFloat(item.price.replace(/,/g, ''));
          const volatility = item.pair === 'DXY' ? 0.005 : 0.1;
          const change = (Math.random() - 0.5) * volatility;
          const newPrice = currentPrice + change;
          const initialPrice = item.pair === 'DXY' ? 104.38 : currentPrice;
          const totalChangePercent = ((newPrice - initialPrice) / initialPrice * 100).toFixed(2);

          return {
              ...item,
              price: newPrice.toLocaleString(undefined, { 
                minimumFractionDigits: 2, 
                maximumFractionDigits: 2 
              }),
              change: `${parseFloat(totalChangePercent) >= 0 ? '+' : ''}${totalChangePercent}%`,
              up: parseFloat(totalChangePercent) >= 0
          };
        }
        return item;
      }));
    }, 5000);

    return () => {
      ws.close();
      clearInterval(interval);
    };
  }, []);

  return data;
}
