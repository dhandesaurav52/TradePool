import { useEffect, useState } from 'react';
import { tradingService } from '../../services/tradingService';

export default function Leaderboard() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => { tradingService.leaderboard().then(setRows); }, []);
  return <div className="p-6"><h1 className="text-2xl font-bold mb-4">Leaderboard</h1><table className="w-full border"><thead><tr><th>User</th><th>Win rate</th><th>Risk</th><th>PnL</th></tr></thead><tbody>{rows.map(r=><tr key={r.userId}><td>{r.displayName}</td><td>{r.winRate}%</td><td>{r.riskConsistency}</td><td>{r.totalPnl}</td></tr>)}</tbody></table></div>;
}
