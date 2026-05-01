import { useEffect, useState } from 'react';
import { tradingService } from '../../services/tradingService';
import { TradeReplayPoint } from '../../types/trading';

export default function TradeReplay() {
  const [points, setPoints] = useState<TradeReplayPoint[]>([]);
  useEffect(() => { tradingService.replay('t1').then(setPoints); }, []);
  return <div className="p-6"><h1 className="text-2xl font-bold mb-4">Trade Timeline / Replay</h1><ol className="space-y-2">{points.map(p=><li key={p.ts} className="border rounded p-2">{new Date(p.ts).toLocaleTimeString()} - {p.price} {p.note?`(${p.note})`:''}</li>)}</ol></div>;
}
