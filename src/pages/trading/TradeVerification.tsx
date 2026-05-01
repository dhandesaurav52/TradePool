import { useEffect, useState } from 'react';
import { tradingService } from '../../services/tradingService';
import { Trade } from '../../types/trading';

export default function TradeVerification() {
  const [trades, setTrades] = useState<Trade[]>([]);
  useEffect(() => { tradingService.listTrades().then(setTrades); }, []);
  return <div className="p-6"><h1 className="text-2xl font-bold mb-4">Trade Verification</h1>{trades.map(t=><div key={t.id} className="border p-3 mb-2 rounded flex justify-between"><span>{t.symbol} ({t.side})</span><button className="px-3 py-1 bg-black text-white rounded" onClick={async()=>{await tradingService.verifyTrade(t.id); setTrades(await tradingService.listTrades());}}>{t.verificationStatus==='verified'?'Verified Badge ✅':'Verify'}</button></div>)}</div>;
}
