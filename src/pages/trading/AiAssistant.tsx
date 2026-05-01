import { useEffect, useState } from 'react';
import { tradingService } from '../../services/tradingService';

export default function AiAssistant() {
  const [insight, setInsight] = useState<any>(null);
  useEffect(() => { tradingService.listTrades().then(([t])=>tradingService.aiInsight(t).then(setInsight)); }, []);
  if (!insight) return null;
  return <div className="p-6"><h1 className="text-2xl font-bold mb-4">AI Trading Assistant</h1><p>{insight.explanation}</p><p>Trend: {insight.trendSuggestion}</p><p>Risk: {insight.riskEvaluation}</p></div>;
}
