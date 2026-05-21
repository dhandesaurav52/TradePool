import { useState, useEffect } from 'react';
import { 
  Radio, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  BookOpen, 
  Image as ImageIcon, 
  Layers, 
  Pin, 
  Copy, 
  Check, 
  ExternalLink,
  Info,
  Sliders,
  Maximize2,
  X,
  Lock,
  MessageSquare,
  CreditCard,
  Shield,
  Sparkles,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, setDoc, getDoc } from 'firebase/firestore';
import { BroadcastMessage } from '../types';
import { useAuth } from '../lib/AuthContext';
import { Link } from 'react-router-dom';

export default function LiveFeed() {
  const [messages, setMessages] = useState<BroadcastMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  // Custom interactive mock "active users" counter that increases and shifts realistically
  const [activeUsers, setActiveUsers] = useState(144);
  const { user, login, isAdmin } = useAuth();

  // Subscription states
  const [subscription, setSubscription] = useState<{
    status: 'free' | 'active';
    plan: string | null;
    expiresAt: string | null;
  }>({ status: 'free', plan: null, expiresAt: null });

  const [pricingPlans, setPricingPlans] = useState({
    monthlyPrice: 1999,
    quarterlyPrice: 4999,
    yearlyPrice: 14999
  });

  // Billing states
  const [showBillingModal, setShowBillingModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [fullName, setFullName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [billingError, setBillingError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch live market feed updates in real time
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
      console.error("Firestore onSnapshot subscription failed:", error);
      setLoading(false);
    });

    // Simulating active students trading globally
    const interval = setInterval(() => {
      setActiveUsers(prev => {
        const delta = Math.floor(Math.random() * 7) - 3;
        const next = prev + delta;
        return next > 80 ? next : 80;
      });
    }, 6000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  // Sync pricing plans from admin settings
  useEffect(() => {
    const unsubPr = onSnapshot(doc(db, 'settings', 'subscriptions'), (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setPricingPlans({
          monthlyPrice: d.monthlyPrice ?? 1999,
          quarterlyPrice: d.quarterlyPrice ?? 4999,
          yearlyPrice: d.yearlyPrice ?? 14999
        });
      }
    });
    return () => unsubPr();
  }, []);

  // Sync user subscription status
  useEffect(() => {
    if (!user) {
      setSubscription({ status: 'free', plan: null, expiresAt: null });
      return;
    }
    const userRef = doc(db, 'users', user.uid);
    const unsubSub = onSnapshot(userRef, (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setSubscription({
          status: d.subscriptionStatus === 'active' ? 'active' : 'free',
          plan: d.subscriptionPlan || null,
          expiresAt: d.subscriptionExpiresAt || null
        });
      } else {
        setSubscription({ status: 'free', plan: null, expiresAt: null });
      }
    }, (error) => {
      console.warn("User subscription fetching failed (possibly non-existent rules):", error);
    });
    return () => unsubSub();
  }, [user]);

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // Compute Risk-to-Reward ratio
  const calculateRR = (entryStr: string, tpStr: string, slStr: string, action: 'BUY' | 'SELL') => {
    const entry = parseFloat(entryStr);
    const tp = parseFloat(tpStr);
    const sl = parseFloat(slStr);
    if (isNaN(entry) || isNaN(tp) || isNaN(sl)) return 'N/A';
    
    const risk = Math.abs(entry - sl);
    const reward = Math.abs(tp - entry);
    if (risk === 0) return 'N/A';
    
    const ratio = (reward / risk).toFixed(1);
    return `1:${ratio}`;
  };

  // Filtering messages
  const filteredMessages = messages.filter(msg => {
    const matchesType = filterType === 'all' || msg.type === filterType;
    const matchesSearch = msg.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          msg.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (msg.signalData?.pair || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPinned = !pinnedOnly || msg.pinned;
    return matchesType && matchesSearch && matchesPinned;
  });

  // Render proper timestamps
  const formatMsgTime = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    try {
      // Handle Firestore Timestamp or Date string
      const date = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + 
             date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="min-h-screen bg-primary/20 pt-6 pb-20 px-4 md:px-8">
      {/* Decorative layout outline with grid */}
      <div className="relative z-10">
        
        {/* Header Unit */}
        <div className="bg-dark-card/40 border border-premium-border/80 rounded-3xl p-6 md:p-8 mb-8 backdrop-blur-xl relative overflow-hidden">
          {/* Neon background decorations */}
          <div className="absolute right-0 top-0 w-80 h-80 bg-pool-green/5 rounded-full filter blur-[100px] pointer-events-none" />
          <div className="absolute left-1/3 bottom-0 w-60 h-60 bg-accent/5 rounded-full filter blur-[80px] pointer-events-none" />

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <span className="flex items-center space-x-1 bg-pool-green/15 text-pool-green text-[10px] font-black tracking-widest uppercase px-3 py-1 rounded-full animate-pulse border border-pool-green/20">
                  <span className="w-1.5 h-1.5 bg-pool-green rounded-full inline-block mr-1.5" />
                  Live Broadcast Terminal
                </span>
                <span className="bg-white/5 border border-premium-border text-text-muted text-[10px] font-mono px-3 py-1 rounded-full">
                  {activeUsers} Traders Connected
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-display font-medium tracking-tight text-text">
                Live Market <span className="text-pool-green">Feed</span>
              </h1>
              <p className="text-sm md:text-base text-text-muted mt-2 max-w-2xl">
                Real-time institutional trade alerts, market diagnostics, and visual technical breakdowns. Maintained live by elite Tradepool capital managers.
              </p>
            </div>

            {isAdmin && (
              <div className="shrink-0">
                <Link
                  to="/admin"
                  state={{ tab: 'live-feed' }}
                  className="inline-flex items-center space-x-2 bg-pool-green hover:brightness-110 text-primary px-6 py-3.5 rounded-full text-xs font-black uppercase tracking-widest shadow-xl shadow-pool-green/10 transition-all font-mono"
                >
                  <Sliders className="w-4 h-4" />
                  <span>Admin Terminal</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Filter / Terminal Settings Control panel */}
        <div className="bg-dark-card/25 border border-premium-border/60 rounded-3xl p-5 mb-8 backdrop-blur-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            
            {/* Filter buttons */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilterType('all')}
                className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                  filterType === 'all' 
                    ? 'bg-text text-primary border-text' 
                    : 'bg-subtle/50 text-text-muted border-premium-border/40 hover:text-text hover:border-premium-border'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>All Updates</span>
              </button>

              <button
                onClick={() => setFilterType('signal')}
                className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                  filterType === 'signal' 
                    ? 'bg-pool-green text-primary border-pool-green' 
                    : 'bg-subtle/50 text-text-muted border-premium-border/40 hover:text-text hover:border-premium-border'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Signals</span>
              </button>

              <button
                onClick={() => setFilterType('alert')}
                className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                  filterType === 'alert' 
                    ? 'bg-yellow-500 text-primary border-yellow-500' 
                    : 'bg-subtle/50 text-text-muted border-premium-border/40 hover:text-text hover:border-premium-border'
                }`}
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Quick Alerts</span>
              </button>

              <button
                onClick={() => setFilterType('image')}
                className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                  filterType === 'image' 
                    ? 'bg-blue-500 text-white border-blue-500' 
                    : 'bg-subtle/50 text-text-muted border-premium-border/40 hover:text-text hover:border-premium-border'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Chart Analysis</span>
              </button>

              <button
                onClick={() => setFilterType('tip')}
                className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                  filterType === 'tip' 
                    ? 'bg-accent text-primary border-accent' 
                    : 'bg-subtle/50 text-text-muted border-premium-border/40 hover:text-text hover:border-premium-border'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Psychology Tips</span>
              </button>
            </div>

            {/* Inputs side */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              {/* Search */}
              <div className="relative flex-grow">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted/60" />
                <input
                  type="text"
                  placeholder="Filter by pair, title, or key terms..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-subtle/40 border border-premium-border/60 rounded-full pl-11 pr-5 py-2.5 text-xs text-text placeholder:text-text-muted/40 outline-none focus:border-pool-green transition-all w-full lg:w-64"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text text-xs"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Pin Switcher */}
              <button
                onClick={() => setPinnedOnly(p => !p)}
                className={`flex items-center justify-center space-x-1.5 px-3.5 py-2.5 rounded-full text-xs font-bold border transition-all ${
                  pinnedOnly 
                    ? 'bg-red-500/10 text-red-500 border-red-500/30 font-extrabold' 
                    : 'bg-subtle/40 text-text-muted border-premium-border/40 hover:text-text'
                }`}
              >
                <Pin className={`w-3.5 h-3.5 ${pinnedOnly ? 'fill-current' : ''}`} />
                <span>Pinned</span>
              </button>
            </div>

          </div>
        </div>

        {/* Premium Upgrade Promotion Banner */}
        {subscription.status !== 'active' && !isAdmin && (
          <div className="mb-8 p-6 md:p-8 rounded-3xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full filter blur-[100px] pointer-events-none" />
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
              <div className="space-y-3">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20 font-mono animate-pulse">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>TRADEPASS ACTIVATION REQUIRED</span>
                </div>
                <h2 className="text-xl md:text-2xl font-display font-medium text-text uppercase italic tracking-tight">
                  Unlock Real-Time Institutional Trade Levels
                </h2>
                <p className="text-xs md:text-sm text-text-muted max-w-3xl leading-relaxed">
                  Join hundreds of profitable Indian traders. Gain instant, unrestricted access to decrypted live setup trigger ranges, direct stop-loss protect points, high-accuracy target profits, and elite institutional markup charts.
                </p>
                
                {/* Visual bullet checklist */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-[11px] text-zinc-400 font-mono">
                  <div className="flex items-center space-x-2">
                    <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>Real-time Buy/Sell triggers & target setups</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>Premium chart markups & channel flags</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>High-probability indices & FX target zones</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>Decrypted technical comments & guidance</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 flex flex-col justify-center">
                <button
                  onClick={() => {
                    if (!user) {
                      login();
                    } else {
                      setShowBillingModal(true);
                    }
                  }}
                  className="px-8 py-4 bg-amber-500 text-black font-mono font-black text-xs tracking-widest rounded-full hover:bg-amber-400 active:scale-95 transition-all shadow-lg shadow-amber-500/10 uppercase italic"
                >
                  {user ? "ACTIVATE TRADER PASS" : "SIGN IN & UPGRADE"}
                </button>
                <div className="text-[9px] text-zinc-500 text-center font-mono uppercase mt-2">
                  Starts at just ₹{pricingPlans.monthlyPrice}/mo
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Premium Active confirmation badge */}
        {subscription.status === 'active' && (
          <div className="mb-8 p-4 rounded-2xl bg-pool-green/5 border border-pool-green/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-pool-green/10 flex items-center justify-center border border-pool-green/15 text-pool-green">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <h5 className="text-xs font-bold text-text uppercase tracking-wider font-mono">Premium Account Active</h5>
                <p className="text-[10px] text-text-muted/65 italic font-sans">Signals, micro-entries, and structural markups are fully decrypted and synchronized.</p>
              </div>
            </div>
            {subscription.plan && (
              <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-pool-green/15 text-pool-green text-[9px] font-mono uppercase font-black tracking-widest">
                Tier: {subscription.plan} pass
              </span>
            )}
          </div>
        )}

        {/* Empty State / Message Feed Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-dark-card/10 border border-premium-border/50 rounded-3xl backdrop-blur-md">
            <div className="w-12 h-12 rounded-full border-2 border-pool-green/20 border-t-pool-green animate-spin mb-4" />
            <span className="text-xs font-mono text-text-muted uppercase tracking-widest">Synchronizing Broadcast Feeds...</span>
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="text-center py-20 bg-dark-card/10 border border-premium-border/50 rounded-3xl backdrop-blur-md">
            <Radio className="w-12 h-12 text-text-muted/20 mx-auto mb-4 animate-pulse" />
            <h3 className="text-lg font-bold text-text mb-1">No Broadcasts Available</h3>
            <p className="text-xs text-text-muted max-w-md mx-auto">
              {searchQuery || pinnedOnly || filterType !== 'all' 
                ? "No posts match current filters. Try resetting the filters or check custom keyword combinations."
                : "The admin feed is currently synchronized and idle. High probability updates are posted during NY and London sessions."}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredMessages.map((msg) => {
              const formattedTime = formatMsgTime(msg.createdAt);
              const isLocked = !!msg.isPremium && subscription.status !== 'active' && !isAdmin;
              
              // Distinguish Cards by Type
              return (
                <div 
                  key={msg.id}
                  className={`group relative bg-dark-card/30 hover:bg-dark-card/45 border ${
                    msg.pinned ? 'border-red-500/20 shadow-lg shadow-red-950/5' : 'border-premium-border/60'
                  } rounded-3xl overflow-hidden transition-all duration-300 backdrop-blur-sm`}
                >
                  {/* Left accent lines for signal cards */}
                  {msg.type === 'signal' && (
                    <div className={`absolute top-0 bottom-0 left-0 w-2 ${
                      msg.signalData?.action === 'BUY' ? 'bg-pool-green' : 'bg-red-500'
                    }`} />
                  )}

                  <div className="p-6 md:p-8">
                    {/* Top Row: Type Indicator, Timestamp, Pin Button / Flag */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div className="flex items-center space-x-2">
                        {msg.type === 'signal' && (
                          <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider font-mono ${
                            msg.signalData?.action === 'BUY' 
                              ? 'bg-pool-green/15 text-pool-green border border-pool-green/20' 
                              : 'bg-red-500/15 text-red-500 border border-red-500/20'
                          }`}>
                            <TrendingUp className="w-3 h-3" />
                            <span>{msg.signalData?.action} Signal</span>
                          </span>
                        )}

                        {msg.type === 'alert' && (
                          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider font-mono bg-yellow-500/15 text-yellow-500 border border-yellow-500/20">
                            <AlertCircle className="w-3 h-3" />
                            <span>Quick Alert</span>
                          </span>
                        )}

                        {msg.type === 'image' && (
                          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider font-mono bg-blue-500/15 text-blue-500 border border-blue-500/20">
                            <ImageIcon className="w-3 h-3" />
                            <span>Technical Analysis</span>
                          </span>
                        )}

                        {msg.type === 'tip' && (
                          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider font-mono bg-accent/15 text-accent border border-accent/20">
                            <BookOpen className="w-3 h-3" />
                            <span>Psychology Tip</span>
                          </span>
                        )}

                        {/* Pinned banner indicator */}
                        {msg.pinned && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase bg-red-500/10 text-red-500 border border-red-500/20">
                            <Pin className="w-2.5 h-2.5 fill-current" />
                            <span>Pinned</span>
                          </span>
                        )}

                        {/* Premium pulse badge */}
                        {msg.isPremium && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-amber-500/15 text-amber-500 border border-amber-500/25 animate-pulse font-mono">
                            <Lock className="w-2.5 h-2.5" />
                            <span>Premium Tier</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-3 text-xs text-text-muted/60 font-mono">
                        <span>{formattedTime}</span>
                        <span className="w-1 h-1 bg-subtle rounded-full" />
                        <span>By {msg.createdBy || 'Trade Mentor'}</span>
                      </div>
                    </div>

                    {/* Title and Base Message */}
                    <div className="mb-4">
                      <h3 className="text-xl font-bold text-text group-hover:text-pool-green transition-colors mb-2">
                        {msg.title}
                      </h3>
                      <p className="text-sm text-text-muted leading-relaxed whitespace-pre-wrap">
                        {msg.message}
                      </p>
                    </div>

                    {/* Conditional rendering based on structure type of block */}
                    
                    {/* MESSAGE TYPE A: STRUCTURAL SIGNAL CARD */}
                    {msg.type === 'signal' && msg.signalData && (
                      <div className="mt-6 bg-subtle/25 border border-premium-border/40 rounded-2xl p-5 md:p-6 relative overflow-hidden">
                        {isLocked && (
                          <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-10">
                            <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-3">
                              <Lock className="w-5 h-5 text-amber-500 animate-pulse" />
                            </div>
                            <h5 className="font-display font-black text-amber-500 text-sm tracking-wider uppercase">Institutional Signal Setup Locked</h5>
                            <p className="text-[11px] text-zinc-400 max-w-sm mt-1 mb-4 italic">
                              Unlock entry trigger prices, protected stop-losses, multiple take-profit ranges, and technical setup comments.
                            </p>
                            <button
                              onClick={() => {
                                if (!user) {
                                  login();
                                } else {
                                  setShowBillingModal(true);
                                }
                              }}
                              className="px-6 py-3 bg-amber-500 text-black font-mono font-black text-[10px] tracking-widest rounded-full hover:bg-amber-400 active:scale-95 transition-all shadow-lg shadow-amber-500/20 uppercase"
                            >
                              {user ? "UNLOCK SETUP INSTANTLY" : "SIGN IN TO UNLOCK"}
                            </button>
                          </div>
                        )}

                        <div className={isLocked ? "blur-sm pointer-events-none select-none opacity-10" : ""}>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <div>
                              <span className="mono-label !text-[9px] text-text-muted/50 uppercase">Asset Pair</span>
                              <div className="text-lg font-black font-mono tracking-wider text-text mt-1">{msg.signalData.pair}</div>
                            </div>
                            <div>
                              <span className="mono-label !text-[9px] text-text-muted/50 uppercase">Entry Price</span>
                              <div className="text-lg font-black font-mono tracking-wider text-text mt-1">{msg.signalData.entry}</div>
                            </div>
                            <div>
                              <span className="mono-label !text-[9px] text-text-muted/50 uppercase">Stop Loss (SL)</span>
                              <div className="text-lg font-black font-mono tracking-wider text-red-500 mt-1">{msg.signalData.sl}</div>
                            </div>
                            <div>
                              <span className="mono-label !text-[9px] text-text-muted/50 uppercase">Target Profit (TP)</span>
                              <div className="text-lg font-black font-mono tracking-wider text-pool-green mt-1">{msg.signalData.tp}</div>
                            </div>
                          </div>

                          {/* Parameters, Risk Level & computed metrics bar */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-premium-border/30">
                            <div className="flex flex-wrap items-center gap-4">
                              <div className="px-3 py-1 rounded-full bg-subtle/50 text-[10px] font-bold text-text-muted border border-premium-border/10 font-mono">
                                Risk Level: <span className={`uppercase font-black ${
                                  msg.signalData.risk.toLowerCase().includes('high') ? 'text-red-500' : 
                                  msg.signalData.risk.toLowerCase().includes('low') ? 'text-pool-green' : 'text-yellow-500'
                                }`}>{msg.signalData.risk}</span>
                              </div>
                              <div className="px-3 py-1 rounded-full bg-pool-green/10 text-[10px] font-bold text-pool-green border border-pool-green/10 font-mono">
                                Risk-Reward Ratio: <span className="font-black">{calculateRR(msg.signalData.entry, msg.signalData.tp, msg.signalData.sl, msg.signalData.action)}</span>
                              </div>
                            </div>

                            {/* Quick copy buttons */}
                            <button
                              onClick={() => handleCopyText(`TRADE: ${msg.signalData?.action} ${msg.signalData?.pair}\nEntry: ${msg.signalData?.entry}\nSL: ${msg.signalData?.sl}\nTP: ${msg.signalData?.tp}`, msg.id)}
                              className="inline-flex items-center space-x-1.5 px-4.5 py-1.5 rounded-full bg-subtle/60 hover:bg-subtle border border-premium-border text-[10px] font-bold text-text-muted hover:text-text font-mono transition-colors"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-pool-green" />
                                  <span className="text-pool-green">Parameters Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy Parameters</span>
                                </>
                              )}
                            </button>
                          </div>

                          {msg.signalData.note && (
                            <div className="mt-4 pt-3 border-t border-premium-border/20 flex items-start space-x-2 text-xs text-text-muted italic">
                              <Info className="w-3.5 h-3.5 text-pool-green shrink-0 mt-0.5" />
                              <span>Note: {msg.signalData.note}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* MESSAGE TYPE C: IMAGE POST */}
                    {msg.type === 'image' && msg.imageUrl && (
                      <div className="mt-4 relative bg-subtle/10 border border-premium-border/40 rounded-2xl overflow-hidden aspect-video max-h-[420px] group-img">
                        {isLocked && (
                          <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-10">
                            <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-3">
                              <Lock className="w-5 h-5 text-amber-500 animate-pulse" />
                            </div>
                            <h5 className="font-display font-black text-amber-500 text-sm tracking-wider uppercase">Premium Chart Locked</h5>
                            <p className="text-[11px] text-zinc-400 max-w-sm mt-1 mb-4 italic">
                              Unlock elite institutional charts, precise channel markups, and target price flags.
                            </p>
                            <button
                              onClick={() => {
                                if (!user) {
                                  login();
                                } else {
                                  setShowBillingModal(true);
                                }
                              }}
                              className="px-6 py-2.5 bg-amber-500 text-black font-mono font-black text-[10px] tracking-widest rounded-full hover:bg-amber-400 active:scale-95 transition-all shadow-lg shadow-amber-500/20 uppercase"
                            >
                              {user ? "UNLOCK ACCESS PLAN" : "SIGN IN TO UNLOCK"}
                            </button>
                          </div>
                        )}
                        <img 
                          src={msg.imageUrl} 
                          alt={msg.title} 
                          className={`w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500 ${isLocked ? "blur-xl opacity-10" : ""}`} 
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                        {!isLocked && (
                          <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                            <button
                              onClick={() => setSelectedImage(msg.imageUrl || null)}
                              className="bg-primary/95 shadow-2xl p-4 rounded-full border border-premium-border hover:scale-115 active:scale-90 transition-all text-pool-green"
                              title="Maximize chart"
                            >
                              <Maximize2 className="w-5 h-5" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* MESSAGE TYPE D: PSYCHOLOGY TIP */}
                    {msg.type === 'tip' && (
                      <div className="mt-4 bg-[#23c55e]/5 border-l-4 border-pool-green/45 p-4 rounded-r-2xl">
                        <div className="font-mono text-[9px] uppercase tracking-wider text-pool-green font-black mb-1">Academy Pro Tip / Psychology Rule</div>
                        <p className="text-xs text-text-muted italic">
                          "Trading with proper mindset yields compounding returns. Keep risk managed and eliminate emotions."
                        </p>
                      </div>
                    )}

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Lightbox Modal for Chart Images */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/95 backdrop-blur-md">
          <div className="absolute inset-0" onClick={() => setSelectedImage(null)} />
          <div className="relative max-w-5xl w-full max-h-[85vh] bg-dark-card border border-premium-border/80 p-2 rounded-3xl overflow-hidden z-10 shadow-2xl">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute right-4 top-4 bg-primary/80 hover:bg-red-500/20 text-text-muted hover:text-red-500 p-2.5 rounded-full border border-premium-border/50 transition-colors z-20"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-full h-full overflow-auto flex items-center justify-center">
              <img 
                src={selectedImage} 
                className="max-w-full max-h-[80vh] rounded-2xl object-contain shadow-2xl" 
                alt="Enlarged chart breakdown"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      )}

      {/* Subscription Billing Checkout Lightbox/Modal */}
      {showBillingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/90 backdrop-blur-md overflow-y-auto">
          <div className="absolute inset-0 bg-black/60 pointer-events-none" />
          
          <div className="relative max-w-lg w-full bg-dark-card border border-premium-border/75 rounded-3xl overflow-hidden z-10 shadow-2xl p-6 md:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={() => {
                setShowBillingModal(false);
                setPaymentSuccess(false);
                setBillingError(null);
              }}
              className="absolute right-4 top-4 bg-primary/80 hover:bg-red-500/15 text-text-muted hover:text-red-500 p-2 rounded-full border border-premium-border/50 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {paymentSuccess ? (
              // Payment Success Display Card
              <div className="py-8 text-center space-y-4 animate-fade-in">
                <div className="w-16 h-16 bg-pool-green/15 text-pool-green rounded-full flex items-center justify-center mx-auto border border-pool-green/35 shadow-xl shadow-pool-green/10">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <div className="text-[10px] font-mono bg-pool-green/10 text-pool-green px-3 py-1 rounded-full uppercase tracking-widest font-black max-w-max mx-auto border border-pool-green/20">
                    ACCESS GRANTED
                  </div>
                  <h3 className="text-2xl font-display font-black text-text uppercase italic tracking-tight">
                    Subscribed to {selectedPlan.toUpperCase()}
                  </h3>
                  <p className="text-xs text-text-muted max-w-sm mx-auto leading-relaxed italic">
                    Trading channel synchronized. Live levels, micro-entries, indicators and direct chart analyses are now fully synchronized and decrypted.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowBillingModal(false);
                    setPaymentSuccess(false);
                    setBillingError(null);
                  }}
                  className="w-full py-4 bg-pool-green text-primary text-[10px] font-black uppercase tracking-widest rounded-xl hover:brightness-110 active:scale-95 transition-all font-mono"
                >
                  DESTRUCT BILLING & RUN METRICS
                </button>
              </div>
            ) : (
              // Billing checkout steps Form
              <div className="space-y-6 font-sans">
                <div>
                  <div className="text-[9px] font-black text-accent uppercase tracking-[0.4em] mb-1 italic flex items-center">
                    <Sparkles className="w-3" />
                    <span className="ml-1.5">Secure Gateway Terminal</span>
                  </div>
                  <h3 className="text-2xl font-display font-black text-text uppercase italic tracking-tight">
                    Activate Trader Pass
                  </h3>
                  <p className="text-[11px] text-text-muted/60 mt-1 italic">
                    Unlock institutional intelligence data. Sync a plan tier below to establish access.
                  </p>
                </div>

                {billingError && (
                  <div className="p-3.5 rounded-xl border border-red-500/25 bg-red-500/10 text-red-500 flex items-center space-x-2.5 text-[11px] font-bold font-mono">
                    <Info className="w-4 h-4 text-red-500 shrink-0 animate-bounce" />
                    <span>{billingError}</span>
                  </div>
                )}

                {/* Plan Selection Tiers Box */}
                <div className="space-y-3">
                  <div className="text-[9px] text-text-muted/50 font-black uppercase tracking-wider font-mono">1. Select Subscription Tier</div>
                  <div className="grid grid-cols-1 gap-2.5">
                    {/* Monthly radio option card */}
                    <div 
                      onClick={() => setSelectedPlan('monthly')}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                        selectedPlan === 'monthly' 
                          ? 'bg-accent/15 border-accent text-text' 
                          : 'bg-primary/20 border-premium-border/40 text-text-muted hover:border-premium-border'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedPlan === 'monthly' ? 'border-accent' : 'border-premium-border'}`}>
                          {selectedPlan === 'monthly' && <div className="w-2.5 h-2.5 bg-accent rounded-full" />}
                        </div>
                        <div>
                          <div className="text-xs font-bold uppercase text-text font-mono">Monthly Plan</div>
                          <div className="text-[10px] text-text-muted/40 italic">Billed every 30 days</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black font-mono text-text">₹{pricingPlans.monthlyPrice}</div>
                        <div className="text-[9px] text-text-muted/40 font-mono">INR / mo</div>
                      </div>
                    </div>

                    {/* Quarterly radio option card */}
                    <div 
                      onClick={() => setSelectedPlan('quarterly')}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between relative overflow-hidden ${
                        selectedPlan === 'quarterly' 
                          ? 'bg-accent/15 border-accent text-text' 
                          : 'bg-primary/20 border-premium-border/40 text-text-muted hover:border-premium-border'
                      }`}
                    >
                      <div className="absolute top-0 right-0 text-[7px] font-mono bg-accent text-primary font-black uppercase px-2 py-0.5 rounded-bl">POPULAR</div>
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedPlan === 'quarterly' ? 'border-accent' : 'border-premium-border'}`}>
                          {selectedPlan === 'quarterly' && <div className="w-2.5 h-2.5 bg-accent rounded-full" />}
                        </div>
                        <div>
                          <div className="text-xs font-bold uppercase text-text font-mono">Quarterly Plan</div>
                          <div className="text-[10px] text-text-muted/40 italic">Billed every 3 months</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black font-mono text-accent">₹{pricingPlans.quarterlyPrice}</div>
                        <div className="text-[9px] text-text-muted/40 font-mono">INR / qtr</div>
                      </div>
                    </div>

                    {/* Yearly radio option card */}
                    <div 
                      onClick={() => setSelectedPlan('yearly')}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between relative overflow-hidden ${
                        selectedPlan === 'yearly' 
                          ? 'bg-accent/15 border-accent text-text' 
                          : 'bg-primary/20 border-premium-border/40 text-text-muted hover:border-premium-border'
                      }`}
                    >
                      <div className="absolute top-0 right-0 text-[7px] font-mono bg-pool-green text-primary font-black uppercase px-2 py-0.5 rounded-bl">BEST VALUE</div>
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedPlan === 'yearly' ? 'border-accent' : 'border-premium-border'}`}>
                          {selectedPlan === 'yearly' && <div className="w-2.5 h-2.5 bg-accent rounded-full" />}
                        </div>
                        <div>
                          <div className="text-xs font-bold uppercase text-text font-mono">Yearly Plan</div>
                          <div className="text-[10px] text-text-muted/40 italic">Billed every 12 months</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black font-mono text-text">₹{pricingPlans.yearlyPrice}</div>
                        <div className="text-[9px] text-text-muted/40 font-mono">INR / yr</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dummy Card Input fields */}
                <form 
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setBillingError(null);
                    setIsProcessingPayment(true);
                    
                    // Simulate processing gateway response latency
                    setTimeout(async () => {
                      try {
                        const expiresAt = new Date();
                        if (selectedPlan === 'monthly') expiresAt.setMonth(expiresAt.getMonth() + 1);
                        else if (selectedPlan === 'quarterly') expiresAt.setMonth(expiresAt.getMonth() + 3);
                        else expiresAt.setFullYear(expiresAt.getFullYear() + 1);

                        // Save directly to Firestore user document
                        await setDoc(doc(db, 'users', user.uid), {
                          subscriptionStatus: 'active',
                          subscriptionPlan: selectedPlan,
                          subscriptionExpiresAt: expiresAt.toISOString()
                        }, { merge: true });

                        setPaymentSuccess(true);
                        setIsProcessingPayment(false);

                        // Soft audio chirp
                        try {
                          const context = new (window.AudioContext || (window as any).webkitAudioContext)();
                          const osc = context.createOscillator();
                          const gain = context.createGain();
                          osc.connect(gain);
                          gain.connect(context.destination);
                          osc.type = 'sine';
                          osc.frequency.setValueAtTime(880, context.currentTime);
                          gain.gain.setValueAtTime(0.04, context.currentTime);
                          osc.start();
                          osc.stop(context.currentTime + 0.15);
                        } catch (e) {}
                      } catch (err) {
                        console.error(err);
                        setBillingError("Sync error. Please try again.");
                        setIsProcessingPayment(false);
                      }
                    }, 1800);
                  }} 
                  className="space-y-4"
                >
                  <div className="text-[9px] text-text-muted/50 font-black uppercase tracking-wider font-mono">2. Enter Checkout Parameters (Simulated)</div>
                  
                  <div className="space-y-1">
                    <label className="text-[9px] text-text-muted font-bold font-mono uppercase block">Cardholder Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Jane Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-primary/30 border border-premium-border/60 rounded-lg px-4 py-3 placeholder:text-text-muted/30 text-xs focus:border-accent text-text outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] text-text-muted font-bold font-mono uppercase block">Card Number</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        required
                        maxLength={19}
                        placeholder="4111 2222 3333 4444"
                        value={cardNumber}
                        onChange={(e) => {
                          let v = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                          let matches = v.match(/\d{4,16}/g);
                          let match = matches && matches[0] || '';
                          let parts = [];
                          for (let i=0, len=match.length; i<len; i+=4) {
                            parts.push(match.substring(i, i+4));
                          }
                          if (parts.length > 0) {
                            setCardNumber(parts.join(' '));
                          } else {
                            setCardNumber(v);
                          }
                        }}
                        className="w-full bg-primary/30 border border-premium-border/60 rounded-lg pl-10 pr-4 py-3 placeholder:text-text-muted/30 text-xs focus:border-accent text-text outline-none font-mono"
                      />
                      <CreditCard className="w-4 h-4 text-text-muted/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] text-text-muted font-bold font-mono uppercase block">Expiration</label>
                      <input 
                        type="text" 
                        required
                        maxLength={5}
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => {
                          let v = e.target.value.replace(/[^0-9]/g, '');
                          if (v.length >= 2) {
                            setCardExpiry(v.substring(0, 2) + '/' + v.substring(2, 4));
                          } else {
                            setCardExpiry(v);
                          }
                        }}
                        className="w-full bg-primary/30 border border-premium-border/60 rounded-lg px-4 py-3 placeholder:text-text-muted/30 text-xs focus:border-accent text-text outline-none font-mono text-center"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-text-muted font-bold font-mono uppercase block">CVV</label>
                      <input 
                        type="password" 
                        required
                        maxLength={3}
                        placeholder="***"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/[^0-9]/g, ''))}
                        className="w-full bg-primary/30 border border-premium-border/60 rounded-lg px-4 py-3 placeholder:text-text-muted/30 text-xs focus:border-accent text-text outline-none font-mono text-center"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isProcessingPayment}
                      className="w-full py-4 bg-accent text-primary text-[10px] font-black uppercase tracking-widest rounded-xl hover:brightness-110 active:scale-95 transition-all shadow-xl shadow-accent/10 flex items-center justify-center font-mono italic"
                    >
                      {isProcessingPayment ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin text-primary" />
                          <span>SECURELY SYNCING CREDENTIALS...</span>
                        </>
                      ) : (
                        <>
                          <Shield className="w-3.5 h-3.5 mr-1.5" />
                          <span>SUBMIT SECURE BILLING GATEWAY</span>
                        </>
                      )}
                    </button>
                    <div className="text-[8px] text-text-muted/40 font-mono text-center uppercase tracking-wider mt-2">
                      SSL encrypted connection • Simulated sandboxed environment
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
