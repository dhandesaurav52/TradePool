import { Trade, TradeReplayPoint, LeaderboardEntry, AiTradeInsight } from '../types/trading';

const cache = new Map<string, { expiry: number; data: unknown }>();
const ttl = 60_000;
const hit = <T,>(k: string): T | null => { const v = cache.get(k); if (!v || v.expiry < Date.now()) return null; return v.data as T; };
const set = (k: string, data: unknown) => cache.set(k, { expiry: Date.now() + ttl, data });

const mockTrades: Trade[] = [
  { id: 't1', userId: 'u1', symbol: 'NIFTY', side: 'buy', quantity: 50, entryPrice: 22800, exitPrice: 22925, openedAt: new Date(Date.now()-86400000).toISOString(), closedAt: new Date().toISOString(), verificationStatus: 'verified', brokerSource: 'zerodha', brokerOrderId: 'ZR123' },
  { id: 't2', userId: 'u2', symbol: 'BANKNIFTY', side: 'sell', quantity: 15, entryPrice: 49000, openedAt: new Date(Date.now()-7200000).toISOString(), verificationStatus: 'pending' }
];

export const tradingService = {
  async listTrades(): Promise<Trade[]> { const c = hit<Trade[]>('trades'); if (c) return c; set('trades', mockTrades); return mockTrades; },
  async verifyTrade(id: string): Promise<void> { const trade = mockTrades.find(t=>t.id===id); if (trade) trade.verificationStatus='verified'; cache.delete('trades'); },
  async replay(tradeId: string): Promise<TradeReplayPoint[]> { const key = `replay:${tradeId}`; const c=hit<TradeReplayPoint[]>(key); if(c) return c; const trade = mockTrades.find(t=>t.id===tradeId); if(!trade) return []; const points = Array.from({length: 12}).map((_,i)=>({ ts: new Date(new Date(trade.openedAt).getTime()+i*300000).toISOString(), price: trade.entryPrice + (i*5*(trade.side==='buy'?1:-1)), note: i===0?'Entry': i===11?'Exit': undefined })); set(key, points); return points; },
  async leaderboard(): Promise<LeaderboardEntry[]> { return [{ userId:'u1', displayName:'Alpha Trader', totalPnl:32000, winRate:68, riskConsistency:81, verifiedTrades:42 },{ userId:'u2', displayName:'Delta Swing', totalPnl:21000, winRate:61, riskConsistency:78, verifiedTrades:35 }]; },
  async aiInsight(trade: Trade): Promise<AiTradeInsight> { const rr = trade.exitPrice ? Math.abs(trade.exitPrice-trade.entryPrice)/trade.entryPrice : 0.01; return { explanation: `${trade.symbol} ${trade.side.toUpperCase()} setup shows structured entry with ${trade.quantity} qty.`, trendSuggestion: trade.side==='buy'?'bullish':'bearish', riskEvaluation: rr > 0.03 ? 'high' : rr > 0.015 ? 'medium' : 'low' }; }
};
