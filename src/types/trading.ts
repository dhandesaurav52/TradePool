export type UserRole = 'admin' | 'user' | 'trader';
export interface Trade { id: string; userId: string; symbol: string; side: 'buy' | 'sell'; quantity: number; entryPrice: number; exitPrice?: number; openedAt: string; closedAt?: string; strategy?: string; brokerOrderId?: string; brokerSource?: 'zerodha' | 'manual'; verificationStatus: 'pending' | 'verified' | 'rejected'; }
export interface TradeReplayPoint { ts: string; price: number; note?: string; }
export interface LeaderboardEntry { userId: string; displayName: string; totalPnl: number; winRate: number; riskConsistency: number; verifiedTrades: number; }
export interface AiTradeInsight { explanation: string; trendSuggestion: 'bullish' | 'bearish' | 'neutral'; riskEvaluation: 'low' | 'medium' | 'high'; }
