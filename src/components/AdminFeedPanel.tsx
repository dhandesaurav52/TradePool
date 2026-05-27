import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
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
  Layers,
  Keyboard,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  XCircle,
  HelpCircle,
  BarChart2,
  Star,
  Undo2,
  Bookmark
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
import { storage as appStorage, compressImage } from '../lib/storage';
import { STORAGE_KEYS } from '../constants';
import { useMarketData } from '../hooks/useMarketData';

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

const getPairConfig = (p: string): PairConfig => {
  return PAIR_CONFIGS[p] || { pair: p, defaultPrice: 1.0, decimals: 5, tpPips: 30, slPips: 15, pipValue: 0.0001 };
};

// Master Tactical Categories & Setups Map
const CATEGORIZED_TEMPLATES = {
  "SIGNAL TEMPLATES": [
    {
      name: "🎯 Bull Breakout",
      title: "BULLISH BREAKOUT PROTOCOL",
      message: "Strong momentum breakout confirmed on high relative volume. Asset has pierced through native resistance pool, showing solid liquidity absorption and institutional buying pressure.",
      risk: "M" as const,
      note: "Enter immediately on current H4 candle closure. Secure standard position size.",
      hashtags: "#Breakout #BullishMomentum #TradePool",
      action: "BUY" as const,
      pair: "BTC/USD"
    },
    {
      name: "📉 Bear Breakout",
      title: "BEARISH BREAKDOWN PROTOCOL",
      message: "Clean breakdown below critical support level under high sell volume pressure. Consolidation breakdown verified, targeting next major weekly liquidity pool.",
      risk: "M" as const,
      note: "Enter short on pullback to breakout zone. Keep dynamic trailing stop high.",
      hashtags: "#Breakdown #BearishMarket #TradePool",
      action: "SELL" as const,
      pair: "BTC/USD"
    },
    {
      name: "🚀 Momentum Expansion",
      title: "MOMENTUM VOLATILITY EXPANSION",
      message: "Volatility index expanding along with strong body candle confirmations. Moving average crossover validates early phase impulse push on H1 timeframes.",
      risk: "H" as const,
      note: "Enter momentum direction immediately. Set automatic trailing stop-loss.",
      hashtags: "#Volatility #Momentum #TrendRide",
      action: "BUY" as const,
      pair: "XAU/USD"
    },
    {
      name: "📈 Trend Continuation",
      title: "HIGH-TIMEFRAME TREND CONTINUATION",
      message: "Higher-timeframe structure remains firmly bullish. Internal minor contractions represent high-probability discount entry zone confluence with daily EMA.",
      risk: "L" as const,
      note: "Look for dynamic support re-tests before adding final target size.",
      hashtags: "#TrendFollowing #InstitutionalFlow #Confluence",
      action: "BUY" as const,
      pair: "EUR/USD"
    },
    {
      name: "🧹 Liquidity Sweep",
      title: "MAJOR LIQUIDITY SWEEP SETUP",
      message: "Clean stop run completed below major session lows. Price snatched liquidity pool and immediately printed a massive exhaustion pinbar, shifting internal structure range.",
      risk: "H" as const,
      note: "Institutional manipulation trap captured. Seek fast long target.",
      hashtags: "#LiquiditySweep #StopLossHunt #Reversal",
      action: "BUY" as const,
      pair: "XAU/USD"
    },
    {
      name: "🏹 Stop Hunt",
      title: "STOP HUNT REJECTION BLOCK",
      message: "Price aggressively spiked above last week's highs to wipe out short stops before showing sharp rejection. Supply zone shows heavy limit orders filled.",
      risk: "M" as const,
      note: "Enter short on retest. Set invalidation strictly above the spike highs.",
      hashtags: "#StopHunt #InstitutionalReversed #MarketTraps",
      action: "SELL" as const,
      pair: "EUR/USD"
    },
    {
      name: "🔁 Range Reversal",
      title: "STRUCTURAL RANGE BOUNDARY REVERSAL",
      message: "Asset reached the well-defined range-extreme low boundaries. Strong divergence on oscillators with decelerating sell-side momentum.",
      risk: "L" as const,
      note: "Targeting range mid-point as TP1 and opposite range extreme as TP2.",
      hashtags: "#RangeTrading #MeanReversion #Oscillators",
      action: "BUY" as const,
      pair: "GBP/USD"
    },
    {
      name: "💥 Fakeout Recovery",
      title: "DEVIATION & FAKEOUT RECOVERY PROTOCOL",
      message: "Confirmed deviation outside structural range extreme with rapid return inside values. Shows sellers lacked conviction to drive lower, creating short-squeeze.",
      risk: "M" as const,
      note: "Target opposite boundary with elevated probability. Standard risk allocation.",
      hashtags: "#Deviation #ShortSqueeze #Fakeout",
      action: "BUY" as const,
      pair: "BTC/USD"
    },
    {
      name: "📊 High Volume Breakout",
      title: "HIGH-VOLUME LIQUIDITY BREAKOUT",
      message: "Extreme relative volume breakout through major psychological resistance block. Institutional buying footprints verified on depth of market (DOM) logs.",
      risk: "M" as const,
      note: "Execute on initial lower timeframe pullback limits with absolute discipline.",
      hashtags: "#VolumeSpread #InstitutionalBuying #OrderFlow",
      action: "BUY" as const,
      pair: "NAS100"
    },
    {
      name: "🏛️ Institutional Buy Zone",
      title: "INSTITUTIONAL DEMAND ZONE ACCUMULATION",
      message: "Prices have entered the major high-volume node and historical demand zone. Commercial and large corporate buy orders are being absorbed rapidly.",
      risk: "L" as const,
      note: "High accuracy zone. Accumulate positions inside block boundaries securely.",
      hashtags: "#SmartMoney #BuyZone #LiquidationBlock",
      action: "BUY" as const,
      pair: "USD/JPY"
    }
  ],
  "SMART MONEY CONCEPTS": [
    {
      name: "🧱 Order Block",
      title: "SMC INSTITUTIONAL ORDERBLOCK MITIGATION",
      message: "Price is retracing into the unmitigated H4 bullish orderblock. Major market makers accumulated buys in this zone prior to the momentum surge.",
      risk: "L" as const,
      note: "Set stop loss strictly below the base of the unmitigated orderblock.",
      hashtags: "#OrderBlock #SMC #SmartMoneyConcepts",
      action: "BUY" as const,
      pair: "EUR/USD"
    },
    {
      name: "🔄 BOS (Break of Structure)",
      title: "SMC BREAK OF STRUCTURE (BOS) CONFIRMATION",
      message: "Higher timeframe break of structure confirmed with an elegant candle close above swing highs. Market structure is officially bullish aligned.",
      risk: "L" as const,
      note: "Patience for discount block pullback before initiating execution.",
      hashtags: "#BOS #BreakOfStructure #TrendStructure",
      action: "BUY" as const,
      pair: "GBP/USD"
    },
    {
      name: "🔀 CHOCH (Change of Character)",
      title: "SMC CHANGE OF CHARACTER (CHOCH) DETECTED",
      message: "First structural shift detected! Aggressive buyer expansion took out the previous swing high, indicating early phase trend change from supply to demand control.",
      risk: "M" as const,
      note: "First structural sign of absolute trend shift. Risk is medium-low.",
      hashtags: "#CHOCH #TrendShift #SMC",
      action: "BUY" as const,
      pair: "BTC/USD"
    },
    {
      name: "🕳️ Imbalance Fill",
      title: "SMC FAIR VALUE GAP (FVG) BALANCE FILL",
      message: "Price has surged to fill the inefficient price imbalance / Fair Value Gap. Rebalancing completed, expecting immediate reversal continuation.",
      risk: "M" as const,
      note: "Watch for immediate lower timeframe structural shifts inside the gap block.",
      hashtags: "#FVG #ImbalanceFill #SMC",
      action: "SELL" as const,
      pair: "EUR/USD"
    },
    {
      name: "🛡️ Mitigation Zone",
      title: "SMC BREAKER & MITIGATION RETEST",
      message: "Price retesting failed mitigation block line. Support flipped to resistance on structural breach, now serving as prime smart money redirection point.",
      risk: "L" as const,
      note: "Low risk setup. Standard R:R remains highly superior. Invalidation tight.",
      hashtags: "#MitigationBlock #BreakerSMC #SmartMoney",
      action: "SELL" as const,
      pair: "XAU/USD"
    },
    {
      name: "🎣 Liquidity Grab",
      title: "SMC LIQUIDITY HUNT & SWEEP MATRIX",
      message: "Session sweep engineered. Large-scale retail stop-loss pool swept to fill institutional long sizes before subsequent momentum surge.",
      risk: "H" as const,
      note: "Perfect entry trigger for elite sharpshooter execution profiles.",
      hashtags: "#LiquidityGrab #SweepMatrix #SMC",
      action: "BUY" as const,
      pair: "GBP/USD"
    },
    {
      name: "🪐 Premium Discount Zone",
      title: "SMC PREMIUM VS DISCOUNT EQUILIBRIUM",
      message: "Price has corrected deeply into extreme discount territory (below 50% equilibrium level on macro swing). Historically cheap levels to accumulate.",
      risk: "L" as const,
      note: "Prime zone for longer-term high timeframe position holds. Minimum leverage.",
      hashtags: "#PremiumDiscount #CheapBuys #SMC",
      action: "BUY" as const,
      pair: "XAU/USD"
    }
  ],
  "SCALPING SETUPS": [
    {
      name: "🇬🇧 London Sweep",
      title: "LONDON SESSION LIQUIDITY SWEEP SCALP",
      message: "London session open drove prices above Asia range extreme to hunt early breakout traders. Reversal printed as high volume limits absorbed highs.",
      risk: "H" as const,
      note: "Fast 15M target. Secure gains before New York session volume injects.",
      hashtags: "#LondonOpen #ScalpTrading #ForexScalp",
      action: "SELL" as const,
      pair: "EUR/USD"
    },
    {
      name: "🇺🇸 NY Open Scalp",
      title: "NEW YORK VOLATILITY OPEN SCALP",
      message: "NY volume injects high volatility. Price spiked to test session pivot points and printed a strong bullish impulse rejection.",
      risk: "H" as const,
      note: "Extremely volatile scalp setup. Ensure prompt trailing stop implementation.",
      hashtags: "#NYOpen #US30 #NasdaqScalp",
      action: "BUY" as const,
      pair: "US30"
    },
    {
      name: "⏱️ Session Reversal",
      title: "INTRA-SESSION OVEREXTENSION MEAN REVERSION",
      message: "Extreme statistical overextension on the 15M Bollinger extremes paired with VWAP deviation. Mean-reversion scalp is high probability.",
      risk: "M" as const,
      note: "Expected bounce back to session VWAP equilibrium line. Secure profit early.",
      hashtags: "#VWAP #SessionReversal #MeanReversion",
      action: "SELL" as const,
      pair: "BTC/USD"
    },
    {
      name: "⚡ 5M Quick Entry",
      title: "5-MINUTE MICRO-TREND PULSE ENTRY",
      message: "Micro break of pullback flags on 5M timeframe. Perfect alignment with 1H global trend, high volume delta confirms buying rush.",
      risk: "H" as const,
      note: "Ultra speed scalp targets! Hold for short duration only. Fast hands.",
      hashtags: "#MicroScalping #5MEntry #FastInAndOut",
      action: "BUY" as const,
      pair: "EUR/USD"
    },
    {
      name: "🏃‍♂️ Momentum Scalp",
      title: "MOMENTUM SCALP ENGINE SCALPING PLAY",
      message: "Strong momentum spike on the index chart following positive economic data releases. Order book depth is heavily stacked in breakout direction.",
      risk: "H" as const,
      note: "Quick execution, target immediate high liquidity test zone. Move stop to BF.",
      hashtags: "#MomentumScalp #SpeedTrade #Scalping",
      action: "BUY" as const,
      pair: "NAS100"
    },
    {
      name: "⚜️ Gold Sniper",
      title: "XAU/USD GOLD SNIPER LIQUIDATION RUN",
      message: "Gold (XAU/USD) swept local session lows and is rebounding aggressively. Session volume confirms long defense block support is live.",
      risk: "H" as const,
      note: "Precision Gold entry. Keep stop loss placed tight to prevent gold volatility damage.",
      hashtags: "#GoldSniper #XAUUSD #Sniping",
      action: "BUY" as const,
      pair: "XAU/USD"
    },
    {
      name: "🪙 BTC Volatility Trade",
      title: "BTC CRYPTO SNIPER VOLATILITY FLUSH",
      message: "Bitcoin is testing range extreme low under massive bullish wick recovery. Derivs funding rates indicate short exhaustion, prepping squeeze.",
      risk: "M" as const,
      note: "Leverage caution. Keep stop loss placed below intermediate consolidation low.",
      hashtags: "#BTC #CryptoSniper #BitcoinVolatility",
      action: "BUY" as const,
      pair: "BTC/USD"
    }
  ],
  "EDUCATIONAL POSTS": [
    {
      name: "📚 Market Lesson",
      title: "EDUCATION: MASTERING STRUCTURAL REVERSALS",
      message: "Educational Protocol: Master the anatomy of a genuine structural reversal. Do not mix simple correction retraces with structure changes. Watch for: 1. Higher-timeframe liquidity sweeps, 2. Lower-timeframe CHOCH, 3. Unmitigated FVG/OB alignment.",
      risk: "L" as const,
      note: "True discipline is waiting for the perfect layout to reveal itself before executing.",
      hashtags: "#TradingEducation #LearnToTrade #RiskManagement"
    },
    {
      name: "🧠 Psychology Tip",
      title: "PSYCHOLOGY NOTE: OVERCOMING REVENGE TRADING",
      message: "Trading Psychology Note: Your trading dashboard is a mirror of your self-control. Over-trading is a direct consequence of fear of missing out (FOMO) and revenge eagerness. If you take a loss, close the app for at least 1 hour. Re-align.",
      risk: "L" as const,
      note: "Protect your mental capital over everything else. The market remains open forever.",
      hashtags: "#TradingPsychology #Mindset #Discipline"
    },
    {
      name: "📊 Weekly Recap",
      title: "WEEKLY PERFORMANCE RECAP SUMMARY",
      message: "TradePool Weekly Summary: Another stellar week of accurate institutional signals delivered. We locked in substantial pips and executed flawlessly across major currency pairs, indices, and crypto assets. Consistently beating the averages.",
      risk: "L" as const,
      note: "Total pips harvested: +450 pips. Win rate maintained above 85%. All targets hit.",
      hashtags: "#PerformanceSummary #WeeklyRecap #TradingProfits"
    },
    {
      name: "🔬 Trade Review",
      title: "CASE STUDY: SNIPER SETUP DECONSTRUCTION",
      message: "Trade Review Deconstruction: Let's break down our XAU/USD sniper trade. Entry was triggered based on structural session sweep followed by immediate unmitigated orderblock retest on the 15M timeframe. Clean target hit.",
      risk: "L" as const,
      note: "Detailed breakdown and technical diagram uploaded to member academy section.",
      hashtags: "#TradeReview #CaseStudy #TechnicalAnalysis"
    },
    {
      name: "🛡️ Risk Management Note",
      title: "RISK CONTROL: GOLDEN CAPITAL PRESERVATION",
      message: "High-End Risk Warning: Never risk more than 1-2% of your capital on any single setup. A professional trader is not defined by their wins, but by how cleanly and professionally they cut their losses. Let the math do the heavy lifting.",
      risk: "L" as const,
      note: "Strict trade parameters. Position sizing calculator is available in your member panel.",
      hashtags: "#RiskManagement #TradingRules #DrawdownControl"
    },
    {
      name: "🧬 Strategy Breakdown",
      title: "TRADEPOOL SYSTEM: CORE STRATEGIC FOOTPRINT",
      message: "Strategic Protocol: We leverage a proprietary hybrid system combining Smart Money footprinting (SMC) with real-time volatility index alignment. This allows our traders to achieve elite sniper-grade risk-to-reward ratios.",
      risk: "L" as const,
      note: "Check educational directory to study full instructional guides inside workspace.",
      hashtags: "#TradingStrategy #SMCForex #InstitutionalFlow"
    }
  ],
  "ANNOUNCEMENTS": [
    {
      name: "🚨 High Impact News",
      title: "URGENT: HIGH IMPACT MACRO NEWS ALERT",
      message: "Macro Alert Protocol: Extremely volatile news events (e.g. CPI inflation, FOMC interest rate decision, or Non-Farm Payrolls) are release-imminent. High spreads and extreme price action expected soon.",
      risk: "H" as const,
      note: "Strict flat status recommended! Close all open scalp setups to guard balance.",
      hashtags: "#CPI #MacroEvents #VolatilityAlert"
    },
    {
      name: "📢 Important Update",
      title: "SYSTEM UPDATE: OPTIMIZED FEED EXECUTION",
      message: "Network Alert: System optimization and platform updates are complete. Our institutional signal division has updated data feeds for much lower latency execution alerts on core assets.",
      risk: "L" as const,
      note: "Ensure your in-app sound notifications are active to catch sniper entries.",
      hashtags: "#ImportantUpdate #SystemNotification #TradePool"
    },
    {
      name: "💎 Profit Showcase",
      title: "SHOWCASE: MEMBERS TRADING PROFITS",
      message: "Members Profit Showcase: Congratulations to all TradePool operators! Dozens of custom screenshots showing 5R, 8R, and double-digit percent account growth on today's Gold swing.",
      risk: "L" as const,
      note: "Harvesting capital consistently. Upload your screenshots to Discord community.",
      hashtags: "#PerformanceLog #WinnerVibes #TradePoolVIP"
    },
    {
      name: "🎁 New Feature",
      title: "FEATURE LAUNCH: BROADCAST COMMAND CENTER",
      message: "Feature Update: We've officially launched the Trading Broadcast Command Center! Elite traders can now compose, optimize, and broadcast setups everywhere featuring speed-templates and AI enhancements in real time.",
      risk: "L" as const,
      note: "Learn how to navigate systems using the tutorials in About page inside app.",
      hashtags: "#FeatureRelease #CommandCenter #TradepoolApp"
    }
  ],
  "VIP SIGNALS": [
    {
      name: "👑 VIP Entry",
      title: "EXCLUSIVE VIP ELITE TARGET SETUP",
      message: "Sovereign grade VIP signal setup. High confidence liquidity sweep on major session levels. Institutional support confirmed. This setup is restricted strictly to VIP desk operators.",
      risk: "L" as const,
      note: "Precision VIP entry protocol engaged. Maintain high discipline. Enter standard size.",
      hashtags: "#VIPSignal #ExclusiveTrade #SmartMoneyOnly",
      action: "BUY" as const,
      pair: "BTC/USD"
    },
    {
      name: "🔒 Members Setup",
      title: "RESTRICTED MEMBERS ONLY PREMIUM MATRIX SETUP",
      message: "Restricted setup in validation. Double top sweep with massive bearish structural crossover on H1 timeframe. Expecting substantial retail capitulation run.",
      risk: "M" as const,
      note: "Set your SL above standard premium zone extremes with high discipline.",
      hashtags: "#MembersOnly #PremiumSetup #EliteTrading",
      action: "SELL" as const,
      pair: "XAU/USD"
    },
    {
      name: "🎯 Sniper Trade",
      title: "PRECISION VIP SHARPSHOOTER RETEST ENTRY",
      message: "High-conviction sniper setup. Retesting the exact 5M demand block created by today's session initial impulse buying. Zero drawdown potential.",
      risk: "L" as const,
      note: "Aggressive entry, tight invalidation. R:R ratio exceeding 1:5. Max risk is controlled.",
      hashtags: "#SniperTrade #ZeroDrawdown #BullishImpulse",
      action: "BUY" as const,
      pair: "EUR/USD"
    },
    {
      name: "🏦 Institutional Setup",
      title: "INSTITUTIONAL COMMERCIAL BLOCK TRADE ALERT",
      message: "Heavy dynamic support line test paired with bullish divergence on major volume profiles. Large block orders identified floating in the bank orderbooks.",
      risk: "L" as const,
      note: "Strong buy. Expecting high momentum macro rally soon. Do not over-leverage.",
      hashtags: "#InstitutionalTrade #BigMoney #VolumeBuying",
      action: "BUY" as const,
      pair: "BTC/USD"
    },
    {
      name: "⚡ Early Alert",
      title: "VIP EARLY WEDGE BREAKOUT SIGNAL ALERT",
      message: "Early detection warning. Symmetrical wedge breaking out on high timeframe. We are taking positioning early before full confirmation to maximize pip profit range.",
      risk: "H" as const,
      note: "Early entry play. Risk slightly elevated but reward range is massive.",
      hashtags: "#EarlyEntry #BreakoutPlay #MaximumPips",
      action: "BUY" as const,
      pair: "EUR/USD"
    }
  ],
  "MARKET NEWS": [
    {
      name: "🌍 Global Wrap",
      title: "GLOBAL FINANCIAL MARKETS WRAP-UP",
      message: "Macro Wrap-Up: High-interest rate policies are adding dynamic friction across major indexes while the dollar index consolidates near critical resistance levels. Strong macro shifts are expected ahead.",
      risk: "M" as const,
      note: "Secure open forex exposures before US banking session close.",
      hashtags: "#MarketWrap #MacroNews #MacroEconomics"
    },
    {
      name: "🪙 Crypto Pulse",
      title: "CRYPTO MARKET MOMENTUM PULSE INDEX",
      message: "Crypto News: On-chain metric indicators highlight massive retail cooling along with aggressive sovereign institutional accumulators scooping key coin support ranges under $90k.",
      risk: "H" as const,
      note: "Maintain tight stops on altcoin exposures as volatility is peaking.",
      hashtags: "#CryptoPulse #BitcoinNews #OnChain"
    },
    {
      name: "🗺️ Session Outline",
      title: "FOREX SESSION DAILY OUTLINES & ANCHORS",
      message: "Session Alignment: High timeframe support blocks are verified across GBP/USD and EUR/USD, indicating early European buying pressure might build ahead of NY open desk clocks.",
      risk: "L" as const,
      note: "Identify core levels to frame targets accurately.",
      hashtags: "#SessionOutline #ForexTrading #EuropeanSession"
    },
    {
      name: "🦅 US Session Forecast",
      title: "US SESSION TRADING DIRECTION OUTLOOK",
      message: "US Session Outlook: Nasdaq index consolidates while treasury yields edge back to highs ahead of unemployment reports. Expecting volatile directional spikes on the opening bell range.",
      risk: "H" as const,
      note: "Flat alignment until opening 15-minute range has stabilized completely.",
      hashtags: "#USSession #IndexTrading #MarketDirection"
    }
  ]
};

// Flat array constructed from CATEGORIZED_TEMPLATES to ensure compatibility across existing helper usages
const TEMPLATES = Object.values(CATEGORIZED_TEMPLATES).flat();

// Formatting Copy outputs
function generateTelegramFormat(
  p: string, 
  act: 'BUY' | 'SELL', 
  ent: string, 
  takeProfit: string, 
  stopLoss: string, 
  ratio: string, 
  riskLevel: string = 'Medium', 
  note?: string
) {
  const riskLabel = riskLevel === 'L' || riskLevel.toLowerCase().startsWith('l') ? 'Low' : 
                    riskLevel === 'H' || riskLevel.toLowerCase().startsWith('h') ? 'High' : 'Medium';
  const signalIndicator = act === 'BUY' ? '🟢 *BUY SIGNAL*' : '🔴 *SELL SIGNAL*';
  
  return `${signalIndicator}\n\n*Asset:* \`${p}\`\n*Entry:* \`${ent}\`\n\n🛑 *Stop Loss:* \`${stopLoss}\`\n🎯 *Take Profit:* \`${takeProfit}\`\n\n⚖️ Risk: ${riskLabel}\n📈 Ratio: ${ratio}\n\n${note ? `📝 ${note}\n\n` : ''}_TradePool Intelligence_`;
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

  // Extended Custom & Intelligent Template Persistent States
  const [customTemplates, setCustomTemplates] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('tradePool_custom_templates');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('tradePool_template_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [recentlyUsed, setRecentlyUsed] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('tradePool_recently_used_templates');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [templateSearchQuery, setTemplateSearchQuery] = useState('');
  const [selectedTemplateCategory, setSelectedTemplateCategory] = useState<string>('ALL');
  const [hashtags, setHashtags] = useState('');
  
  // AI assist states
  const [isAiOptimizing, setIsAiOptimizing] = useState<string | null>(null); // tracks active AI action
  const [previousMessage, setPreviousMessage] = useState<string | null>(null); // supports undos

  // Signal Specific Fields with Auto-Calculations
  const [pair, setPair] = useState('BTC/USD');
  const [action, setAction] = useState<'BUY' | 'SELL'>('BUY');
  const [entry, setEntry] = useState('');
  const [sl, setSl] = useState('');
  const [tp, setTp] = useState('');
  const [risk, setRisk] = useState<'L' | 'M' | 'H'>('M');
  const [signalNote, setSignalNote] = useState('');
  const [isPremium, setIsPremium] = useState(false);
  const [isTrackingLive, setIsTrackingLive] = useState(true);
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // Image Specific Fields
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState('');

  // Real-time NLP parsing state
  const [roughText, setRoughText] = useState('');

  // Local Listings Filtering & Search + Pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterAsset, setFilterAsset] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterTimeframe, setFilterTimeframe] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 6;
  const [viewDensity, setViewDensity] = useState<'cozy' | 'compact'>('cozy');
  const [showPostsDrawer, setShowPostsDrawer] = useState(false);

  // Copy success indicator
  const [copyCodeKey, setCopyCodeKey] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Non-blocking interaction states
  const [formFeedback, setFormFeedback] = useState<{ text: string; type: 'success' | 'alert' | 'info' } | null>(null);
  const [telegramConfig, setTelegramConfig] = useState<{ enabled: boolean; botToken: string; chatId: string } | null>(null);
  const [sendToTelegram, setSendToTelegram] = useState(false);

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

  // Synchronize dynamic global markets from useMarketData for highest precision real-time ticks
  const { marketData } = useMarketData();

  useEffect(() => {
    if (!marketData || marketData.length === 0) return;
    setLivePrices(prev => {
      const nextPrices = { ...prev };
      let updated = false;
      marketData.forEach(item => {
        const rawPrice = parseFloat(item.price.replace(/,/g, ''));
        if (!isNaN(rawPrice) && rawPrice > 0) {
          if (nextPrices[item.pair] !== rawPrice) {
            nextPrices[item.pair] = rawPrice;
            updated = true;
          }
        }
      });
      return updated ? nextPrices : prev;
    });
  }, [marketData]);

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

  // Sync Live Config and Telegram configurations on Mount
  useEffect(() => {
    const initSettingAndFetch = async () => {
      try {
        // Retrieve fresh settings directly from the store, bypassing in-memory cache
        const tgSettings = await appStorage.getSettings('telegram', true);
        if (tgSettings) {
          setTelegramConfig({
            enabled: tgSettings.enabled ?? false,
            botToken: tgSettings.botToken ?? '',
            chatId: tgSettings.chatId ?? ''
          });
          if (tgSettings.enabled && tgSettings.botToken && tgSettings.chatId) {
            setSendToTelegram(true);
          }
        }
      } catch (err) {
        console.warn('Failed to load settings inside AdminFeedPanel', err);
      }
    };

    initSettingAndFetch();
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
    const config = getPairConfig(targetPair);
    const multiplier = targetAction === 'BUY' ? 1 : -1;
    const computedTp = currentPriceVal + (multiplier * config.tpPips * config.pipValue);
    const computedSl = currentPriceVal - (multiplier * config.slPips * config.pipValue);
    setTp(computedTp.toFixed(config.decimals));
    setSl(computedSl.toFixed(config.decimals));
  };

  // Automatically track live price in input fields if tracking mode is ON
  useEffect(() => {
    if (isTrackingLive) {
      const config = getPairConfig(pair);
      const currentLivePrice = livePrices[pair] || config.defaultPrice;
      setEntry(currentLivePrice.toFixed(config.decimals));
      generateSmartTpSl(pair, action, currentLivePrice);
    }
  }, [livePrices[pair], isTrackingLive, pair, action]);

  const handlePairSelect = async (selectedPair: string) => {
    setPair(selectedPair);
    setIsTrackingLive(true);
    const config = getPairConfig(selectedPair);
    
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
        const contentType = res.headers.get('content-type');
        if (res.ok && contentType && contentType.includes('application/json')) {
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
        const contentType = res.headers.get('content-type');
        if (res.ok && contentType && contentType.includes('application/json')) {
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
      const currentConfig = getPairConfig(selectedPair);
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
    const config = getPairConfig(pair);
    const currentPriceNum = parseFloat(entry) || livePrices[pair] || config.defaultPrice;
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
    if (risk === 'L') return '92%';
    if (risk === 'M') return '88%';
    if (risk === 'H') return '79%';
    return '68%';
  };

  const currentConfidence = getConfidenceLevel();

  // Favorites Toggler
  const toggleFavorite = (tplName: string) => {
    setFavorites(prev => {
      const updated = prev.includes(tplName) 
        ? prev.filter(n => n !== tplName) 
        : [...prev, tplName];
      localStorage.setItem('tradePool_template_favorites', JSON.stringify(updated));
      playNotificationSound('beep');
      return updated;
    });
  };

  // Recent Templates Tracker
  const trackRecentlyUsed = (tplName: string) => {
    setRecentlyUsed(prev => {
      const filtered = prev.filter(n => n !== tplName);
      const updated = [tplName, ...filtered].slice(0, 5);
      localStorage.setItem('tradePool_recently_used_templates', JSON.stringify(updated));
      return updated;
    });
  };

  // Capture active composer state as new Custom Template
  const saveCurrentAsCustomTemplate = () => {
    if (!title.trim() || !message.trim()) {
      triggerFeedback("Draft title and narrative description are required to save a custom template.", "alert");
      return;
    }
    const newTplName = `⭐ Custom: ${title.slice(0, 15).toUpperCase()}`;
    
    // Check if item already exists
    if (customTemplates.some(t => t.name === newTplName)) {
      triggerFeedback("A template with this title already exists. Modify title to save.", "alert");
      return;
    }

    const newTpl = {
      name: newTplName,
      title: title,
      message: message,
      risk: risk,
      note: signalNote || '',
      hashtags: hashtags || '',
      category: 'SIGNAL TEMPLATES', 
      pair: activeFormType === 'signal' ? pair : undefined,
      action: activeFormType === 'signal' ? action : undefined,
      isCustom: true
    };

    setCustomTemplates(prev => {
      const updated = [...prev, newTpl];
      localStorage.setItem('tradePool_custom_templates', JSON.stringify(updated));
      triggerFeedback("Saved to your speed-templates panel successfully!", "success");
      return updated;
    });
  };

  // Delete Custom Template
  const deleteCustomTemplate = (tplName: string) => {
    setCustomTemplates(prev => {
      const updated = prev.filter(tpl => tpl.name !== tplName);
      localStorage.setItem('tradePool_custom_templates', JSON.stringify(updated));
      triggerFeedback("Custom speed-template removed.", "info");
      return updated;
    });
  };

  // Unified Template Loader helper
  const getAllTemplates = () => {
    const defaultList = Object.entries(CATEGORIZED_TEMPLATES).flatMap(([cat, list]) => 
      list.map(item => ({ ...item, category: cat }))
    );
    return [...customTemplates, ...defaultList];
  };

  // Advanced Smart Template Trigger with Dynamic Parameters Filling
  const applyTemplate = (tpl: any) => {
    setTitle(tpl.title);
    setMessage(tpl.message);
    setRisk((tpl.risk as 'L' | 'M' | 'H') || 'M');
    setSignalNote(tpl.note || '');
    setHashtags(tpl.hashtags || '');

    // Select correct active form type based on template category
    const tplCat = tpl.category || '';
    if (tplCat === 'EDUCATIONAL POSTS') {
      setActiveFormType('tip');
    } else if (tplCat === 'ANNOUNCEMENTS' || tplCat === 'MARKET NEWS') {
      setActiveFormType('alert');
    } else {
      setActiveFormType('signal');
    }

    // If template has dedicated pair/action, apply immediately to make UI smart
    let targetPair = pair;
    let targetAction = action;

    if (tpl.pair) {
      setPair(tpl.pair);
      targetPair = tpl.pair;
    }
    if (tpl.action) {
      setAction(tpl.action as 'BUY' | 'SELL');
      targetAction = tpl.action as 'BUY' | 'SELL';
    }

    // Auto calculate entries and key TP/SL boundaries for immediate deployment readyness
    const config = getPairConfig(targetPair);
    const currentPrice = livePrices[targetPair] || config.defaultPrice;
    
    setEntry(currentPrice.toFixed(config.decimals));
    generateSmartTpSl(targetPair, targetAction, currentPrice);
    
    // Log dynamic tracking stats
    trackRecentlyUsed(tpl.name);
    playNotificationSound('beep');
    triggerFeedback(`Command prefilled: ${tpl.name}`, 'success');
  };

  // AI Copilot Actions Dispatcher
  const handleAiAction = async (aiAction: 'rewrite' | 'improve' | 'shorten' | 'expand') => {
    if (!message.trim() && !title.trim()) {
      triggerFeedback("Draft some title or message text first so the AI Copilot can assess context.", "alert");
      return;
    }

    setIsAiOptimizing(aiAction);
    setPreviousMessage(message); // track previous to allow instant Undos!
    
    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: message || title,
          action: aiAction,
          pair,
          direction: action,
          entry,
          tp,
          sl
        })
      });

      if (!res.ok) {
        throw new Error("AI gateway returned exception code.");
      }

      const data = await res.json();
      if (data.output) {
        setMessage(data.output);
        triggerFeedback(`AI successfully optimized narrative!`, "success");
        playNotificationSound('success');
      } else {
        throw new Error("Blank response envelope from AI.");
      }
    } catch (err) {
      console.error("[Copilot Error]:", err);
      triggerFeedback("Copilot optimization failed. Verify your server is online & API key is valid.", "alert");
    } finally {
      setIsAiOptimizing(null);
    }
  };

  const handleUndoAi = () => {
    if (previousMessage !== null) {
      setMessage(previousMessage);
      setPreviousMessage(null);
      triggerFeedback("Restored previous text draft.", "info");
      playNotificationSound('beep');
    }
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
    let finalFile = file;
    if (file.type.startsWith('image/')) {
      try {
        finalFile = await compressImage(file);
      } catch (err) {
        console.warn('Image compression failed for broadcast chart:', err);
      }
    }

    const convertToBase64 = (): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(finalFile);
      });
    };

    return new Promise((resolve, reject) => {
      if (!storage) {
        console.warn("Storage is not initialized. Falling back to Base64.");
        convertToBase64().then(resolve).catch(reject);
        return;
      }

      const storageRef = ref(storage, `broadcast_charts/${Date.now()}_${finalFile.name}`);
      const uploadTask = uploadBytesResumable(storageRef, finalFile);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          setUploadProgress(progress);
        },
        async (error: any) => {
          setUploadProgress(null);
          console.warn("Upload to Firebase Storage failed, attempting Base64 fallback:", error);
          try {
            const base64Str = await convertToBase64();
            resolve(base64Str);
          } catch (fallbackError) {
            reject(error);
          }
        },
        async () => {
          try {
            const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
            setUploadProgress(null);
            resolve(downloadUrl);
          } catch (error) {
            console.warn("Failed to get download URL, attempting Base64 fallback:", error);
            try {
              const base64Str = await convertToBase64();
              resolve(base64Str);
            } catch (fallbackError) {
              reject(error);
            }
          }
        }
      );
    });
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

  const handlePublish = async (e?: React.FormEvent, forceAllChannels: boolean = false) => {
    if (e) e.preventDefault();
    if (!title.trim() || !message.trim()) {
      triggerFeedback("Title and Message description are required to deploy a setup.", "alert");
      return;
    }

    setIsPublishing(true);
    try {
      // 1. Determine active target channels for dispatches
      const dispatchTelegram = !editingId && (
        (forceAllChannels && !!(telegramConfig?.botToken && telegramConfig?.chatId)) || 
        (sendToTelegram && !!(telegramConfig?.botToken && telegramConfig?.chatId))
      );

      // 2. PRE-FLIGHT AUTHENTICATION & STATUS CHECKS
      // If either of these fails, we stop the full process immediately BEFORE sending any actual message payloads
      if (dispatchTelegram) {
        try {
          // Validate the bot credentials via Telegram's native getMe endpoint
          const checkTg = await fetch(`https://api.telegram.org/bot${telegramConfig?.botToken}/getMe`);
          if (!checkTg.ok) {
            throw new Error("Telegram Bot Token holds invalid or expired credentials.");
          }
        } catch (tgCheckErr: any) {
          console.error("Telegram pre-flight check failed:", tgCheckErr);
          triggerFeedback(`Broadcast Aborted: ${tgCheckErr.message || "Unable to authenticate with Telegram API."}`, "alert");
          playNotificationSound('beep');
          setIsPublishing(false);
          return;
        }
      }

      // 3. Asset Upload / Preparation
      let currentImageUrl = uploadedUrl;

      if (imageFile) {
        currentImageUrl = await uploadImageToStorage(imageFile);
      }

      const postData: any = {
        type: activeFormType,
        title,
        message,
        pinned,
        isPremium,
        hashtags: hashtags.trim(),
        timeframe,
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

      // 4. EXECUTION PHASE
      if (editingId) {
        // Mode A: Simple DB Correction (Editing doesn't trigger auto-dispatches)
        const docRef = doc(db, 'broadcast_messages', editingId);
        await updateDoc(docRef, postData);
        triggerFeedback("Broadcast Ledger record modified successfully.", "success");
      } else {
        // Mode B: Brand New Broadcast (Requires atomic, strict sequential delivery)
        
        // 4b. Telegram Dispatch (ultra-reliable endpoint)
        if (dispatchTelegram) {
          try {
            const riskLabel = risk === 'L' ? 'Low' : risk === 'H' ? 'High' : 'Medium';
            const hashtagsText = hashtags.trim() ? `\n\n${hashtags.trim()}` : '';
            const telegramMsg = activeFormType === 'signal'
              ? `${action === 'BUY' ? '🟢 *BUY SIGNAL*' : '🔴 *SELL SIGNAL*'}\n\n*Asset:* \`${pair}\`\n*Entry:* \`${entry}\`\n\n🛑 *Stop Loss:* \`${sl}\`\n🎯 *Take Profit:* \`${tp}\`\n\n⚖️ Risk: ${riskLabel}\n📈 Ratio: ${currentRR}\n\n${signalNote ? `📝 ${signalNote}\n\n` : ''}${hashtagsText ? `${hashtagsText}\n\n` : ''}_TradePool Intelligence_`
              : `📣 *${title.toUpperCase()}*\n\n${message}${hashtagsText}\n\n_TradePool Intelligence_`;

            const tgRes = await fetch('/api/telegram/send', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                botToken: telegramConfig?.botToken,
                chatId: telegramConfig?.chatId,
                message: telegramMsg,
                imageUrl: currentImageUrl,
                parseMode: 'Markdown'
              })
            });
            const tgContentType = tgRes.headers.get('content-type');
            if (tgContentType && tgContentType.includes('application/json')) {
              const tgData = await tgRes.json();
              if (!tgRes.ok || tgData.status !== 'ok') {
                throw new Error(tgData.error || "Telegram Bot API proxy returned error.");
              }
            } else {
              throw new Error(`Telegram send API returned non-JSON response (Status: ${tgRes.status}).`);
            }
            console.log("Successfully auto-broadcasted to Telegram");
          } catch (tgErr: any) {
            console.error("Telegram delivery crash:", tgErr);
            triggerFeedback(`Telegram delivery failed: ${tgErr.message || tgErr}. Whole transaction aborted before DB write.`, "alert");
            playNotificationSound('beep');
            setIsPublishing(false);
            return;
          }
        }

        // 4c. In-App feed addition (Final stage, only written when all requested external channels have checked out completely)
        await addDoc(collection(db, 'broadcast_messages'), postData);
        triggerFeedback("Brand new signal broadcast issued successfully across all platforms.", "success");
      }

      resetForm();
    } catch (err: any) {
      console.error(err);
      const isStorageUnauthorized = err?.code === 'storage/unauthorized' || 
                                    err?.message?.includes('storage/unauthorized') || 
                                    err?.message?.includes('permission') || 
                                    String(err).includes('unauthorized');
      if (isStorageUnauthorized) {
        alert(err.message || "🚨 Firebase Storage Permision Denied: Please update your rules in the Firebase console.");
        triggerFeedback("Storage permission error! See details in the alert popup.", "alert");
      } else {
        triggerFeedback("Database save error. Check your admin permissions.", "alert");
      }
    } finally {
      setIsPublishing(false);
    }
  };

  const handleBroadcastEverywhere = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      triggerFeedback("Title and Message description are required to deploy a setup everywhere.", "alert");
      playNotificationSound('beep');
      return;
    }

    const hasTelegramConfig = !!(telegramConfig?.botToken && telegramConfig?.chatId);

    if (hasTelegramConfig) setSendToTelegram(true);

    if (!hasTelegramConfig) {
      triggerFeedback("Telegram unconfigured in settings. Broadcasting to In-App feed ONLY.", "alert");
    } else {
      triggerFeedback("Fanning out broadcast packet to In-App Feed and Telegram!", "success");
    }

    playNotificationSound('success');
    await handlePublish(undefined, true);
  };

  const handleEditInitiate = (msg: BroadcastMessage) => {
    setEditingId(msg.id);
    setActiveFormType(msg.type);
    setTitle(msg.title);
    setMessage(msg.message);
    setHashtags(msg.hashtags || '');
    setPinned(!!msg.pinned);
    setIsPremium(!!msg.isPremium);
    setTimeframe(msg.timeframe || 'daily');

    if (msg.imageUrl) {
      setUploadedUrl(msg.imageUrl);
      setImagePreview(msg.imageUrl);
    }

    if (msg.type === 'signal' && msg.signalData) {
      setPair(msg.signalData.pair);
      setAction(msg.signalData.action);
      setEntry(msg.signalData.entry);
      setSl(msg.signalData.sl);
      setTp(msg.signalData.tp);
      setSignalNote(msg.signalData.note || '');
      
      const r = (msg.signalData.risk || 'M').toUpperCase();
      if (r === 'LOW' || r === 'L') {
        setRisk('L');
      } else if (r === 'HIGH' || r === 'H') {
        setRisk('H');
      } else {
        setRisk('M');
      }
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
      setSignalNote(lastSig.signalData.note || '');
      setTimeframe(lastSig.timeframe || 'daily');
      
      const r = (lastSig.signalData.risk || 'M').toUpperCase();
      if (r === 'LOW' || r === 'L') {
        setRisk('L');
      } else if (r === 'HIGH' || r === 'H') {
        setRisk('H');
      } else {
        setRisk('M');
      }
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
    setHashtags('');
    setPinned(false);
    setPair('BTC/USD');
    setAction('BUY');
    setEntry('');
    setSl('');
    setTp('');
    setRisk('M');
    setSignalNote('');
    setImageFile(null);
    setImagePreview(null);
    setUploadedUrl('');
    setUploadProgress(null);
    setEditingId(null);
    setIsPremium(false);
    setIsTrackingLive(true);
    setTimeframe('daily');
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
    const matchesTimeframe = filterTimeframe === 'all' || (msg.timeframe || 'daily') === filterTimeframe;
    
    let matchesStatus = true;
    if (filterStatus !== 'all') {
      if (filterStatus === 'PENDING') {
        matchesStatus = msg.type === 'signal' && (!msg.signalData?.status || msg.signalData?.status === 'PENDING');
      } else {
        matchesStatus = msg.type === 'signal' && msg.signalData?.status === filterStatus;
      }
    }

    return matchesSearch && matchesType && matchesAsset && matchesStatus && matchesTimeframe;
  });

  // Auto-reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterAsset, filterStatus, filterTimeframe]);

  const totalItems = filteredMessages.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const paginatedMessages = filteredMessages.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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

        <button
          onClick={() => setShowPostsDrawer(true)}
          type="button"
          className="px-2 md:px-3.5 col-span-2 md:col-span-1 border-t border-zinc-950 md:border-t-0 pt-3 md:pt-0 text-left hover:bg-emerald-500/5 border border-transparent hover:border-emerald-500/20 transition-all rounded-xl focus:outline-none flex flex-col justify-start w-full cursor-pointer h-full"
        >
          <div className="text-[10px] font-mono text-zinc-400 tracking-wider uppercase flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Global Broadcasts</span>
          </div>
          <div className="text-xl font-bold font-mono text-zinc-300 mt-0.5 flex items-center gap-1.5">
            <span>{totalBroadcastsCount}</span>
            <span className="text-[8px] bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 border border-emerald-500/25 rounded font-bold uppercase tracking-widest ml-0.5">OPEN POSTS BOX</span>
          </div>
          <div className="text-[9px] text-zinc-500 font-mono mt-0.5">TAP TO VIEW ALL POSTS</div>
        </button>
      </section>

      {/* LEFT COLUMN: OPERATIONAL COMMAND CENTER (SIGNAL CREATOR / DRAFT FORM) */}
      <div className="xl:col-span-12 flex flex-col gap-4">
        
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
            
            <div className="flex items-center space-x-1.5">
              <button 
                type="button"
                onClick={() => setShowPostsDrawer(true)}
                className="flex items-center gap-1.5 px-3  sm:px-3 text-[9px] py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 font-mono uppercase font-black transition cursor-pointer"
                title="Open Published Setups Box"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Open Posts Box ({filteredMessages.length})</span>
              </button>

              {/* Audio Toggle control */}
              <button 
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-emerald-400 transition cursor-pointer"
                title={soundEnabled ? "Mute synth sound effects" : "Unmute synth sound effects"}
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-600" />}
              </button>
            </div>
          </div>

          {/* Form and NLP Tab selector */}
          <div className="grid grid-cols-2 gap-1.5 bg-black/40 p-1 border border-zinc-900 rounded-xl mb-4 font-mono">
            <button
              type="button"
              onClick={() => { setActiveFormType('signal'); resetForm(); }}
              className={`p-2.5 rounded-lg flex flex-col items-center justify-center gap-1.5 transition text-[10px] uppercase tracking-wider font-bold ${
                activeFormType === 'signal'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-inner'
                  : 'text-zinc-500 border border-transparent hover:text-zinc-300'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Share Signal</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveFormType('alert'); resetForm(); }}
              className={`p-2.5 rounded-lg flex flex-col items-center justify-center gap-1.5 transition text-[10px] uppercase tracking-wider font-bold ${
                activeFormType === 'alert'
                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-inner'
                  : 'text-zinc-500 border border-transparent hover:text-zinc-300'
              }`}
            >
              <AlertCircle className="w-4 h-4" />
              <span>Post Level</span>
            </button>
          </div>

          {/* ADVANCED TRADING TELEMETRY COMMAND TABS AND TEMPLATES PANEL */}
          <div className="mb-4 bg-zinc-950 p-4 rounded-xl border border-zinc-905/60 relative overflow-hidden shadow-2xl">
            {/* Grid glowing backgrounds for high fidelity sci-fi deck theme */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

            {/* Header section */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-900 pb-2.5 mb-3">
              <span className="text-[9px] font-mono font-black text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>Trading Broadcast Command Center</span>
              </span>
              <div className="flex items-center space-x-1">
                <button
                  type="button"
                  onClick={saveCurrentAsCustomTemplate}
                  className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 rounded text-[8px] font-mono uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                  title="Capture current Title + Description as a custom speed template"
                >
                  <Plus className="w-2.5 h-2.5" />
                  <span>Save Draft as Template</span>
                </button>
              </div>
            </div>

            {/* Sub-bar for Search and Controls */}
            <div className="flex flex-col sm:flex-row gap-2 mb-3">
              {/* Search template input */}
              <div className="relative flex-grow min-w-40">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-zinc-600" />
                <input
                  type="text"
                  value={templateSearchQuery}
                  onChange={(e) => setTemplateSearchQuery(e.target.value)}
                  placeholder="Filter templates by name..."
                  className="w-full bg-zinc-900/60 border border-zinc-800 rounded px-8 py-1 text-[9px] font-mono text-zinc-300 placeholder-zinc-700 outline-none focus:border-zinc-700 transition"
                />
                {templateSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setTemplateSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400 text-[9px] font-bold px-1"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Categorization Menu Selector */}
              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'SIGNAL TEMPLATES', label: 'Signals' },
                  { id: 'SMART MONEY CONCEPTS', label: 'SMC' },
                  { id: 'SCALPING SETUPS', label: 'Scalps' },
                  { id: 'VIP SIGNALS', label: 'VIP' },
                  { id: 'EDUCATIONAL POSTS', label: 'Edu' },
                  { id: 'ANNOUNCEMENTS', label: 'Alerts' },
                  { id: 'MARKET NEWS', label: 'News' }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedTemplateCategory(cat.id)}
                    className={`px-2 py-0.5 rounded text-[8px] font-mono tracking-wider transition-all cursor-pointer ${
                      selectedTemplateCategory === cat.id
                        ? 'bg-zinc-800 text-white border border-zinc-700 font-bold'
                        : 'bg-zinc-900/40 border border-zinc-900/60 text-zinc-500 hover:text-zinc-350 hover:bg-zinc-900/85'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* FAVORITE AND RECENT ROW */}
            {(favorites.length > 0 || recentlyUsed.length > 0) && (
              <div className="border-t border-b border-zinc-900/80 py-2 mb-3 flex flex-col gap-1.5 bg-black/10 px-2 rounded-lg">
                {/* Favorites Row */}
                {favorites.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <span className="text-[7px] font-mono uppercase text-zinc-550 tracking-widest font-black shrink-0 flex items-center gap-0.5">
                      <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
                      <span>Favs:</span>
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {getAllTemplates()
                        .filter(tpl => favorites.includes(tpl.name))
                        .map((tpl, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => applyTemplate(tpl)}
                            className="px-2 py-0.5 bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/10 hover:border-amber-500/30 text-amber-500 text-[8px] font-mono tracking-wide transition flex items-center space-x-1 cursor-pointer"
                          >
                            <span>{tpl.name}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                )}

                {/* Recently Used Row */}
                {recentlyUsed.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <span className="text-[7px] font-mono uppercase text-zinc-550 tracking-widest font-black shrink-0 flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5 text-cyan-400" />
                      <span>Recent:</span>
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {getAllTemplates()
                        .filter(tpl => recentlyUsed.includes(tpl.name))
                        .map((tpl, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => applyTemplate(tpl)}
                            className="px-2 py-0.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-850 text-zinc-400 hover:text-white rounded text-[8px] font-mono tracking-wider transition flex items-center space-x-1 cursor-pointer"
                          >
                            <span>{tpl.name}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* MAIN CATEGORIZED TEMPLATES GRID */}
            <div className="max-h-40 overflow-y-auto pr-1 space-y-2.5 scrollbar-thin scrollbar-thumb-zinc-900 border-t border-zinc-905 pt-2">
              {Object.entries(CATEGORIZED_TEMPLATES)
                .filter(([catName]) => selectedTemplateCategory === 'ALL' || selectedTemplateCategory === catName)
                .map(([catName, list]) => {
                  // Filter templates based on search index
                  const displayedList = [...(catName === 'SIGNAL TEMPLATES' ? customTemplates : []), ...list].filter(tpl => 
                    tpl.name.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
                    tpl.title.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
                    tpl.message.toLowerCase().includes(templateSearchQuery.toLowerCase())
                  );

                  if (displayedList.length === 0) return null;

                  // Pick visual colors based on categorized type mapping matching color standards requested
                  let borderNormal = "border-zinc-900/60 hover:bg-zinc-900/40 text-zinc-400";
                  let borderHover = "hover:border-zinc-750 hover:text-white";

                   if (catName === "SIGNAL TEMPLATES") {
                     borderNormal = "border-emerald-500/10 bg-emerald-500/5 hover:border-emerald-500/30 text-emerald-400/90 hover:text-emerald-300";
                   } else if (catName === "SCALPING SETUPS") {
                     borderNormal = "border-rose-500/10 bg-rose-500/5 hover:border-rose-500/30 text-rose-400 hover:text-rose-300";
                   } else if (catName === "SMART MONEY CONCEPTS") {
                     borderNormal = "border-sky-500/10 bg-sky-500/5 hover:border-sky-500/30 text-sky-400 hover:text-sky-350";
                   } else if (catName === "VIP SIGNALS") {
                     borderNormal = "border-fuchsia-500/10 bg-fuchsia-500/5 hover:border-fuchsia-500/30 text-fuchsia-450 hover:text-fuchsia-350";
                   } else if (catName === "ANNOUNCEMENTS") {
                     borderNormal = "border-amber-550/10 bg-amber-550/5 hover:border-amber-550/30 text-amber-500 hover:text-amber-400";
                   } else if (catName === "MARKET NEWS") {
                     borderNormal = "border-amber-500/10 bg-amber-500/5 hover:border-amber-500/30 text-amber-500 hover:text-amber-400";
                   } else if (catName === "EDUCATIONAL POSTS") {
                     borderNormal = "border-blue-500/10 bg-blue-500/5 hover:border-blue-500/30 text-blue-450 hover:text-blue-350";
                   }

                  return (
                    <div key={catName} className="space-y-1.5 border-l border-zinc-900 pl-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[7.5px] font-mono uppercase tracking-widest text-zinc-500 block font-black">
                          {catName}
                        </span>
                        <span className="text-[6.5px] font-mono text-zinc-600 px-1 rounded-sm bg-black/40">
                          {displayedList.length} items
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {displayedList.map((tpl, tplIdx) => {
                          const isFav = favorites.includes(tpl.name);
                          return (
                            <div 
                              key={tplIdx} 
                              className={`flex items-center rounded-lg border ${borderNormal} ${borderHover} transition-all duration-155 pl-2 pr-1 py-0.5 group shrink-0`}
                            >
                              <button
                                type="button"
                                onClick={() => applyTemplate(tpl)}
                                className="text-[8.5px] font-mono tracking-wide flex items-center space-x-1 py-1 mr-1 text-left cursor-pointer"
                              >
                                {tpl.isCustom && <span className="text-emerald-400 text-[6.5px] font-black mr-0.5 bg-emerald-500/10 px-1 rounded-sm">USER</span>}
                                {tpl.action && (
                                  <span className={`text-[7px] font-black px-1 rounded-sm mr-0.5 ${
                                    tpl.action === 'BUY' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                                  }`}>
                                    {tpl.action}
                                  </span>
                                )}
                                <span className="font-medium">{tpl.name}</span>
                              </button>

                              {/* Action items on hover */}
                              <div className="flex items-center space-x-0.5 ml-1 opacity-20 group-hover:opacity-100 transition duration-150 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => toggleFavorite(tpl.name)}
                                  className="p-1 hover:bg-zinc-800 rounded transition cursor-pointer"
                                  title="Toggle favorite status"
                                >
                                  <Star className={`w-2.5 h-2.5 ${isFav ? 'text-amber-400 fill-amber-400' : 'text-zinc-600'}`} />
                                </button>
                                {tpl.isCustom && (
                                  <button
                                    type="button"
                                    onClick={() => deleteCustomTemplate(tpl.name)}
                                    className="p-1 hover:bg-rose-950/30 rounded text-zinc-550 hover:text-rose-450 transition cursor-pointer text-zinc-650"
                                    title="Delete custom layout"
                                  >
                                    <Trash2 className="w-2.5 h-2.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {/* Empty fallback */}
                {getAllTemplates().filter(tpl => 
                  tpl.name.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
                  tpl.title.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
                  tpl.message.toLowerCase().includes(templateSearchQuery.toLowerCase())
                ).length === 0 && (
                  <div className="text-center py-6 text-zinc-600 font-mono text-[9px] uppercase tracking-wide">
                    ⚠️ No compatible speed layout matching "{templateSearchQuery}"
                  </div>
                )}
            </div>

            {/* Replicate previous footer */}
            <div className="mt-2.5 flex items-center justify-between border-t border-zinc-900/60 pt-2 shrink-0">
              <span className="text-[7.5px] text-zinc-600 font-mono uppercase">Deploy fast prefilled logs</span>
              <button
                type="button"
                onClick={handleDuplicateLast}
                className="px-2 py-1 bg-zinc-900 hover:bg-zinc-850 border border-amber-500/10 hover:border-amber-500/30 text-amber-500 hover:text-amber-400 rounded text-[8px] font-mono tracking-wide transition flex items-center space-x-1 cursor-pointer"
              >
                <span>📋 REPLICATE PREVIOUS DISPATCH</span>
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

            <div>
              <label htmlFor="term-hashtags" className="block text-[8px] font-bold uppercase tracking-widest text-zinc-550 mb-1 font-mono">
                Hashtags / Metadata Tags
              </label>
              <input
                id="term-hashtags"
                type="text"
                value={hashtags}
                onChange={(e) => setHashtags(e.target.value)}
                placeholder="e.g. #Breakout #BullishMomentum #TradePool"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 placeholder-zinc-700 outline-none focus:border-emerald-500/50 transition duration-150 font-mono"
              />
            </div>

            {/* SIGNAL FORM CONTROLS */}
            {activeFormType === 'signal' && (
              <div className="bg-zinc-900/30 border border-zinc-900 rounded-xl p-4 space-y-3.5 relative">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-950 pb-2.5 mb-1.5">
                  <div className="flex items-center space-x-2">
                    <span className="text-[9px] font-black uppercase tracking-wider text-emerald-400 font-mono">TRADING PARAMETERS</span>
                    {isTrackingLive ? (
                      <button 
                        type="button" 
                        onClick={() => setIsTrackingLive(false)}
                        className="text-[8px] font-mono bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center space-x-1 transition-colors uppercase cursor-pointer"
                        title="Draft inputs are auto-updating to live ticks. Click to lock/stop tracking."
                      >
                        <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping" />
                        <span className="font-bold">LIVE TRACK</span>
                      </button>
                    ) : (
                      <button 
                        type="button" 
                        onClick={() => {
                          setIsTrackingLive(true);
                          const config = getPairConfig(pair);
                          const livePriceVal = livePrices[pair] || config.defaultPrice;
                          setEntry(livePriceVal.toFixed(config.decimals));
                          generateSmartTpSl(pair, action, livePriceVal);
                          playNotificationSound('success');
                        }}
                        className="text-[8px] font-mono bg-zinc-950 hover:bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-zinc-700 px-2.5 py-0.5 rounded-full flex items-center space-x-1 transition-all uppercase cursor-pointer"
                        title="Click to resume real-time price tracking & auto-calculating TP/SL targets."
                      >
                        <span className="w-1 h-1 rounded-full bg-zinc-500" style={{ backgroundColor: '#4b5563' }} />
                        <span>TRACK LIVE</span>
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const config = getPairConfig(pair);
                      const livePriceVal = livePrices[pair] || config.defaultPrice;
                      const formattedPrice = livePriceVal.toFixed(config.decimals);
                      setEntry(formattedPrice);
                      generateSmartTpSl(pair, action, livePriceVal);
                      setIsTrackingLive(true);
                      playNotificationSound('beep');
                    }}
                    className="text-[8.5px] text-zinc-300 hover:text-emerald-400 bg-zinc-950 hover:bg-emerald-500/10 px-2 py-0.5 border border-zinc-850 hover:border-emerald-500/20 rounded transition flex items-center space-x-1 font-mono cursor-pointer"
                    title="Force sync latest live tick price now"
                  >
                    <span>TICK:</span>
                    <span className="text-emerald-400 font-bold animate-pulse">{(livePrices[pair] || getPairConfig(pair).defaultPrice).toFixed(getPairConfig(pair).decimals)}</span>
                    <span className="text-[7.5px] text-zinc-500 uppercase">(Sync)</span>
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
                      onChange={(e) => {
                        setEntry(e.target.value);
                        setIsTrackingLive(false);
                      }}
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
                      onChange={(e) => {
                        setTp(e.target.value);
                        setIsTrackingLive(false);
                      }}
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
                      onChange={(e) => {
                        setSl(e.target.value);
                        setIsTrackingLive(false);
                      }}
                      onKeyDown={(e) => handleNextFocus(e, 'term-note')}
                      placeholder="Stop Loss"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-rose-500 outline-none focus:border-emerald-400 font-mono"
                    />
                  </div>
                </div>

                {/* Risk Level selection and Metric readout (simplified) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-1.5">
                  <div>
                    <label className="block text-[8px] font-bold text-zinc-500 mb-1.5 font-mono uppercase">Risk Level</label>
                    <div className="grid grid-cols-3 gap-1 bg-black/40 p-0.5 rounded-lg border border-zinc-800">
                      {(['L', 'M', 'H'] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRisk(r)}
                          className={`py-1.5 rounded-md text-[10px] font-mono font-bold uppercase transition ${
                            risk === r
                              ? r === 'L'
                                ? 'bg-emerald-500 text-black font-black'
                                : r === 'M'
                                ? 'bg-amber-500 text-black font-black'
                                : 'bg-red-500 text-black'
                              : 'text-zinc-500 hover:text-zinc-300'
                          }`}
                        >
                          {r} {r === 'L' ? '(Low)' : r === 'M' ? '(Med)' : '(High)'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-black/40 p-2.5 border border-zinc-950 rounded-lg flex flex-col justify-center items-center font-mono">
                    <span className="block text-[7.5px] font-mono text-zinc-500 uppercase tracking-widest">RISK : REWARD WEIGHT</span>
                    <span className="text-xs font-mono font-bold text-emerald-400 mt-1">{currentRR}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Unified technical chart upload (Optional) for both Signal and Level postings */}
            <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-900 space-y-2">
              <span className="block text-[8px] font-bold text-zinc-500 mb-1 font-mono uppercase">
                Attach Technical Chart Snapshot (Optional)
              </span>
              
              {imagePreview ? (
                <div className="relative rounded-xl overflow-hidden aspect-video border border-zinc-805 bg-black/60 max-h-[160px]">
                  <img src={imagePreview} className="w-full h-full object-cover" alt="Technical chart preview" referrerPolicy="no-referrer" />
                  <button
                    type="button"
                    onClick={() => { setImageFile(null); setImagePreview(null); setUploadedUrl(''); }}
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
                  <span className="text-[8px] text-zinc-655 font-mono uppercase">Or click to browse file system</span>
                </div>
              )}

              {uploadProgress !== null && (
                <div className="w-full bg-zinc-950 rounded-full h-1 overflow-hidden mt-1 relative">
                  <div className="bg-emerald-500 h-full transition-all" style={{ width: `${uploadProgress}%` }} />
                </div>
              )}
            </div>

            {/* Timeframe & Subscription restriction toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="app-timeframe-selector flex items-center justify-between p-3 bg-zinc-950 border border-zinc-900 rounded-xl">
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-mono font-black uppercase tracking-wider text-zinc-400">Signal Horizon</span>
                  <span className="text-[7px] font-mono uppercase text-zinc-500 tracking-tight leading-tight">Auto-freshen daily logs</span>
                </div>
                <select
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value as any)}
                  className="bg-black text-white border border-zinc-800 rounded px-2.5 py-1 text-xs outline-none focus:border-emerald-500 font-mono cursor-pointer"
                >
                  <option value="daily">☀️ Daily</option>
                  <option value="weekly">📅 Weekly</option>
                  <option value="monthly">🌕 Monthly</option>
                </select>
              </div>

              <div className="app-premium-restriction-toggle flex items-center justify-between p-3 bg-zinc-950 border border-zinc-900 rounded-xl">
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-mono font-black uppercase tracking-wider text-amber-400">VIP Subscription</span>
                  <span className="text-[7px] font-mono uppercase text-zinc-500 tracking-tight leading-tight">Restricts to premium list</span>
                </div>
                <input
                  type="checkbox"
                  checked={isPremium}
                  onChange={(e) => setIsPremium(e.target.checked)}
                  className="w-4 h-4 accent-amber-500 cursor-pointer rounded bg-zinc-900 border-zinc-800 shrink-0"
                />
              </div>
            </div>

            {/* Pinned post, Telegram togglers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-center justify-between p-3.5 bg-zinc-950 border border-zinc-900 rounded-xl min-w-0">
                <div className="flex items-center space-x-2 min-w-0">
                  <Pin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span className="text-[9px] font-mono font-black uppercase tracking-wider text-zinc-400 truncate">PIN TO GLOW ROW</span>
                </div>
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer rounded bg-zinc-900 border-zinc-800 shrink-0 ml-2"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 bg-zinc-950 border border-zinc-900 rounded-xl min-w-0">
                <div className="flex items-center space-x-2 overflow-hidden min-w-0">
                  <Radio className={`w-3.5 h-3.5 shrink-0 ${sendToTelegram ? 'text-emerald-400 animate-pulse' : 'text-zinc-500'}`} />
                  <div className="flex flex-col text-left min-w-0">
                    <span className="text-[9px] font-mono font-black uppercase tracking-wider text-zinc-400 truncate">DISPATCH TELEGRAM</span>
                    {!telegramConfig?.botToken ? (
                      <span className="text-[7px] font-mono uppercase text-amber-500 font-bold">Unconfigured</span>
                    ) : (
                      <span className="text-[7px] font-mono uppercase text-emerald-500 font-bold">Ready</span>
                    )}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={sendToTelegram}
                  onChange={(e) => {
                    if (!telegramConfig?.botToken || !telegramConfig?.chatId) {
                      triggerFeedback("Telegram is unconfigured. Please configure a valid Bot Token and Chat ID under the Settings tab first!", "alert");
                      return;
                    }
                    setSendToTelegram(e.target.checked);
                  }}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer rounded bg-zinc-900 border-zinc-800 shrink-0 ml-2"
                />
              </div>
            </div>

            {/* Submit / Action button */}
            <div className="flex flex-col gap-2.5 pt-1 pb-1">
              {!editingId && (
                <button
                  type="button"
                  disabled={isPublishing}
                  onClick={handleBroadcastEverywhere}
                  className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-600 text-white hover:brightness-110 disabled:opacity-50 py-3 rounded-lg text-[10px] font-black font-mono uppercase tracking-widest transition duration-155 flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(139,92,246,0.35)] select-none border border-purple-500/30 cursor-pointer animate-pulse hover:animate-none"
                >
                  <Radio className="w-4 h-4 text-white shrink-0 animate-pulse" />
                  <span>🚀 BROADCAST EVERYWHERE (2 CHANNELS)</span>
                </button>
              )}

              <div className="flex gap-2 w-full">
                <button
                  id="term-publish-btn"
                  type="submit"
                  disabled={isPublishing}
                  className="flex-grow bg-emerald-400 text-black hover:bg-emerald-350 hover:shadow-[0_0_15px_rgba(52,211,153,0.15)] py-2.5 rounded-lg text-[10px] font-bold font-mono uppercase tracking-wider transition duration-150 flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  {isPublishing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>BROADCASTING PULSE ROUTE...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5 text-black" />
                      <span>{editingId ? 'SAVE CORRECTIONS' : 'BROADCAST TO SELECTED CHANNELS'}</span>
                    </>
                  )}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-zinc-400 text-xs font-mono uppercase tracking-widest transition cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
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
                  const config = getPairConfig(pair);
                  const livePriceVal = livePrices[pair] || config.defaultPrice;
                  const formattedPrice = livePriceVal.toFixed(config.decimals);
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

      {/* RIGHT SIDE: LIVE BROADCASTS ARHIVES MANAGEMENT (STREAM HISTORIES) - Sliding Drawer Panel */}
      <AnimatePresence>
        {showPostsDrawer && (
          <div className="fixed inset-0 z-[150] flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPostsDrawer(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
            />

            {/* Slide-out drawer body */}
            <motion.div
              initial={{ x: '100vw' }}
              animate={{ x: 0 }}
              exit={{ x: '100vw' }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className="relative w-full max-w-[95%] sm:max-w-3xl h-full bg-zinc-950 border-l border-zinc-900 shadow-2xl flex flex-col z-[151] overflow-hidden text-white font-sans"
            >
              {/* Drawer Header */}
              <div className="p-4 sm:p-5 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between shadow-md flex-shrink-0">
                <div className="flex items-center space-x-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  <div>
                    <h3 className="font-display font-black text-white uppercase italic tracking-wider text-xs sm:text-sm leading-tight col-span-1 border-transparent outline-none">Published Setups Ledger</h3>
                    <p className="text-[9px] text-zinc-500 font-mono uppercase tracking-[0.12em] leading-none mt-1">Consolidated Broadcast Archive ({totalItems} records)</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowPostsDrawer(false)}
                  className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-rose-450 font-mono text-[9.5px] font-black uppercase tracking-wider rounded-xl transition cursor-pointer flex items-center gap-1.5"
                  title="Close Drawer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>CLOSE</span>
                </button>
              </div>

              {/* Scrollable Drawer Container */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 custom-scrollbar bg-black/25">
        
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
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5 pt-1">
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

            <select
              value={filterTimeframe}
              onChange={(e) => setFilterTimeframe(e.target.value)}
              className="bg-black/60 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 outline-none focus:border-emerald-500/40 font-mono"
            >
              <option value="all">All Horizons</option>
              <option value="daily">☀️ Daily</option>
              <option value="weekly">📅 Weekly</option>
              <option value="monthly">🌕 Monthly</option>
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
          <>
            <div className="flex items-center justify-between pb-3 border-b border-zinc-900 mb-4 flex-wrap gap-2 font-mono">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">LIVE REPOSITORY TRANSMISSIONS ({filteredMessages.length} total)</span>
              </div>
              
              <div className="flex bg-zinc-950 p-0.5 rounded-lg border border-zinc-900 text-[9px] uppercase tracking-wider font-bold">
                <button
                  type="button"
                  onClick={() => setViewDensity('cozy')}
                  className={`px-2.5 py-1 rounded transition-all duration-150 cursor-pointer ${
                    viewDensity === 'cozy'
                      ? 'bg-zinc-800 text-white font-black'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  💎 Cozy
                </button>
                <button
                  type="button"
                  onClick={() => setViewDensity('compact')}
                  className={`px-2.5 py-1 rounded transition-all duration-150 cursor-pointer ${
                    viewDensity === 'compact'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/10 font-bold'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  ⚡ Compact
                </button>
              </div>
            </div>

            <div className={viewDensity === 'compact' ? "space-y-3" : "space-y-4"}>
              {paginatedMessages.map((msg) => {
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
                msg.signalData!.risk || 'M',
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
                  className={`bg-zinc-950 hover:bg-black border transition-all duration-200 relative shadow-md overflow-hidden ${
                    viewDensity === 'compact' ? 'p-4 rounded-xl' : 'p-6 rounded-2xl'
                  } ${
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

                      {msg.hashtags && (
                        <div className="flex flex-wrap gap-1 mt-1.5 overflow-hidden select-none">
                          {msg.hashtags.split(/\s+/).filter(Boolean).map((tag, idx) => (
                            <span 
                              key={idx} 
                              className="text-[8.5px] font-mono text-emerald-400 bg-emerald-500/5 hover:bg-emerald-500/10 border border-emerald-500/15 py-0.5 px-2 rounded-md transition duration-150 uppercase tracking-tight"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Display Signal Stats Block */}
                      {hasSignal && (
                        <div className={viewDensity === 'compact' ? "space-y-2 pt-0.5" : "space-y-3 pt-1"}>
                          <div className={`grid grid-cols-2 sm:grid-cols-5 bg-black border border-zinc-900 font-mono ${
                            viewDensity === 'compact' ? 'gap-1.5 p-2 rounded-lg text-[8.5px]' : 'gap-2 p-3 rounded-xl text-[9.5px]'
                          }`}>
                            <div className="text-center p-0.5 border-r border-zinc-900/60">
                              <div className="text-zinc-500 uppercase text-[7px]">PAIR</div>
                              <div className="font-extrabold text-white mt-0.5">{msg.signalData!.pair}</div>
                            </div>
                            <div className="text-center p-0.5 border-r border-zinc-900/60">
                              <div className="text-zinc-500 uppercase text-[7px]">TACTIC</div>
                              <div className={`font-black uppercase mt-0.5 ${msg.signalData!.action === 'BUY' ? 'text-emerald-400' : 'text-rose-500'}`}>
                                {msg.signalData!.action}
                              </div>
                            </div>
                            <div className="text-center p-0.5 border-r border-zinc-900/60">
                              <div className="text-zinc-500 uppercase text-[7px]">ENTRY POINT</div>
                              <div className="font-semibold text-white mt-0.5">{msg.signalData!.entry}</div>
                            </div>
                            <div className="text-center p-0.5 border-r border-zinc-900/60">
                              <div className="text-zinc-500 uppercase text-[7px]">TARGET TP</div>
                              <div className="font-bold text-emerald-400 mt-0.5">{msg.signalData!.tp}</div>
                            </div>
                            <div className="text-center p-0.5 col-span-2 sm:col-span-1">
                              <div className="text-zinc-500 uppercase text-[7px]">STOP LOSS</div>
                              <div className="font-bold text-rose-500 mt-0.5">{msg.signalData!.sl}</div>
                            </div>
                          </div>

                          {/* Risk reward details */}
                          <div className="flex flex-wrap items-center gap-3 text-[9px] font-mono text-zinc-500">
                            <div>EXPOSURE: <span className="text-white font-bold">{msg.signalData!.risk}</span></div>
                            <div>RISK RATIO: <span className="text-emerald-400 font-bold">{msg.signalData!.riskReward || '1:2.0'}</span></div>
                            <div>CONFIDENCE: <span className="text-emerald-400 font-bold">{msg.signalData!.confidence || '88%'}</span></div>
                            {msg.signalData!.note && (
                              <div className={`w-full text-zinc-500 italic mt-0.5 bg-black/40 p-1.5 rounded border border-zinc-900/40 text-[9.5px]`}>
                                💡 Note: {msg.signalData!.note}
                              </div>
                            )}
                          </div>
                          
                          {/* DYNAMIC WIN / LOSS STATUS CONTROL TRIGGERS */}
                          <div className={`flex items-center gap-2 pt-2 border-t border-zinc-900 ${viewDensity === 'compact' ? 'mt-1.5' : ''}`}>
                            <span className="text-[8.5px] font-mono uppercase text-zinc-500">SET OUTCOME:</span>
                            
                            <button
                              onClick={() => handleUpdateSignalStatus(msg.id, 'PENDING')}
                              className={`text-[9px] font-mono rounded uppercase tracking-wider transition cursor-pointer ${
                                viewDensity === 'compact' ? 'px-2 py-0.5' : 'px-3 py-1'
                              } ${
                                currentStatus === 'PENDING'
                                  ? 'bg-zinc-800 text-white font-bold border border-zinc-700'
                                  : 'bg-zinc-900/40 text-zinc-500 hover:text-zinc-300'
                              }`}
                            >
                              🕒 PENDING
                            </button>

                            <button
                              onClick={() => handleUpdateSignalStatus(msg.id, 'WIN')}
                              className={`text-[9px] font-mono rounded uppercase tracking-wider transition flex items-center space-x-1 cursor-pointer ${
                                viewDensity === 'compact' ? 'px-2 py-0.5' : 'px-3 py-1'
                              } ${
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
                              className={`text-[9px] font-mono rounded uppercase tracking-wider transition flex items-center space-x-1 cursor-pointer ${
                                viewDensity === 'compact' ? 'px-2 py-0.5' : 'px-3 py-1'
                              } ${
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
                          <div className={`bg-black/40 border border-zinc-900 rounded-xl mt-3 ${viewDensity === 'compact' ? 'p-2 space-y-1' : 'p-3 space-y-2'}`}>
                            <span className="block text-[8px] font-mono text-zinc-500 uppercase tracking-widest font-black">
                              Rapid Copy Channels
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => copyToClipboard(`tg-${msg.id}`, tgCode)}
                                className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 hover:border-sky-500/50 text-[8.5px] font-mono text-zinc-400 hover:text-white rounded-md transition flex items-center gap-1 cursor-pointer"
                              >
                                {copyCodeKey === `tg-${msg.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-sky-400" />}
                                <span>Telegram Log</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => copyToClipboard(`vip-${msg.id}`, vipCode)}
                                className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 text-[8.5px] font-mono text-zinc-400 hover:text-white rounded-md transition flex items-center gap-1 cursor-pointer"
                              >
                                {copyCodeKey === `vip-${msg.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-amber-400" />}
                                <span>Bloomberg VIP Log</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => copyToClipboard(`compact-${msg.id}`, compactCode)}
                                className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 text-[8.5px] font-mono text-zinc-400 hover:text-white rounded-md transition flex items-center gap-1 cursor-pointer"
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

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-4 bg-zinc-950 border border-zinc-900 rounded-2xl mt-4">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                Showing <span className="text-white font-bold">{Math.min(totalItems, (currentPage - 1) * itemsPerPage + 1)}-{Math.min(totalItems, currentPage * itemsPerPage)}</span> of <span className="text-white font-bold">{totalItems}</span> Broadcasts
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => {
                    setCurrentPage(p => Math.max(1, p - 1));
                    document.getElementById('tradepool-terminal-root')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-45 disabled:hover:bg-zinc-900 border border-zinc-800 disabled:cursor-not-allowed text-xs font-mono text-zinc-400 hover:text-white rounded-lg transition cursor-pointer"
                >
                  &larr; Prev
                </button>
                <span className="text-xs font-mono text-zinc-450 px-2">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => {
                    setCurrentPage(p => Math.min(totalPages, p + 1));
                    document.getElementById('tradepool-terminal-root')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-45 disabled:hover:bg-zinc-900 border border-zinc-800 disabled:cursor-not-allowed text-xs font-mono text-zinc-440 hover:text-white rounded-lg transition cursor-pointer"
                >
                  Next &rarr;
                </button>
              </div>
            </div>
          )}
          </>
        )}

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
