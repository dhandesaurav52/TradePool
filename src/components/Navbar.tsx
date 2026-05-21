import { Link, useLocation } from 'react-router-dom';
import { Menu, X, BookOpen, MessageSquare, Info, Phone, Radio, ChevronRight, User as UserIcon, LogOut, Settings, Moon, Sun } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS, LOGO_URL } from '../constants';
import { useMarketData } from '../hooks/useMarketData';
import { useAuth } from '../lib/AuthContext';

const NAV_LINKS = [
  { name: 'Levels & Signals', path: '/live-feed', icon: Radio },
  { name: 'Courses', path: '/courses', icon: BookOpen },
  { name: 'About', path: '/about', icon: Info },
  { name: 'Contact', path: '/contact', icon: Phone },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [liveSession, setLiveSession] = useState<{ active: boolean; link: string; title: string } | null>(null);
  const { user, isAdmin, login, logout } = useAuth();
  const location = useLocation();
  const { marketData, apiStatus } = useMarketData();
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    }
    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserMenu]);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('theme') as 'dark' | 'light') || 'dark';
  });

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
  };

  useEffect(() => {
    const savedTheme = (localStorage.getItem('theme') as 'dark' | 'light') || 'dark';
    setTheme(savedTheme);
  }, []);

  const isActive = (path: string) => location.pathname === path;

  useEffect(() => {
    const checkLive = async () => {
      try {
        const live = await storage.getSettings(STORAGE_KEYS.LIVE_SESSION);
        if (live) setLiveSession(live as any);
        else setLiveSession(null);
      } catch (e) {
        console.warn("Failed to check live session:", e);
      }
    };
    checkLive();
    const interval = setInterval(checkLive, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex flex-col">
      {/* Ticker Tape */}
      <div className="bg-dark-card/30 border-b border-premium-border/50 overflow-hidden backdrop-blur-xl relative z-10 transition-colors flex items-center h-8">
        {/* Scrolling Ticker region */}
        <div className="flex-grow overflow-hidden relative">
          <div className="flex animate-ticker whitespace-nowrap">
            {[...marketData, ...marketData, ...marketData, ...marketData].map((item, i) => (
              <div key={i} className="flex items-center space-x-3.5 px-8 border-r border-premium-border/20 group py-1 select-none">
                <div className="flex items-center space-x-2">
                  <span className={`text-[8.5px] px-1 py-0.5 rounded font-black ${
                    item.up 
                      ? 'bg-pool-green/10 text-pool-green border border-pool-green/20' 
                      : 'bg-red-500/10 text-red-500 border border-red-500/20'
                  }`}>
                    {item.up ? '▲' : '▼'}
                  </span>
                  <span className="mono-label group-hover:text-text transition-colors !text-[9.5px] font-bold">{item.pair}</span>
                </div>
                <span className="text-[10.5px] font-mono text-text tabular-nums opacity-90 tracking-tight">
                  {item.price}
                </span>
                <span className={`text-[10px] font-mono font-bold tracking-tight ${item.up ? 'text-pool-green' : 'text-red-500'}`}>
                  {item.change}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* API Diagnostic Status Indicators - Floating Far Right */}
        <div className="flex-shrink-0 flex items-center h-full border-l border-premium-border/50 bg-primary/95 px-3 md:px-4 space-x-2 md:space-x-3 backdrop-blur-md relative z-20">
          {/* Crypto Diagnostic Bulb */}
          <div 
            className="flex items-center cursor-help group/diag relative"
            title={apiStatus.crypto === 'connected' ? "Crypto: Live feed synced via Binance WebSocket" : "Crypto: Reconnecting websocket stream..."}
          >
            <span className="text-[8px] font-mono tracking-wider text-text-muted/70 uppercase mr-1.5 hidden md:inline">CRYPTO</span>
            <span className="relative flex h-2 w-2">
              {apiStatus.crypto === 'connected' && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                apiStatus.crypto === 'connected' ? 'bg-pool-green' : apiStatus.crypto === 'connecting' ? 'bg-amber-400' : 'bg-rose-500'
              }`}></span>
            </span>
          </div>

          <div className="w-[1px] h-3 bg-premium-border/40" />

          {/* Forex/Indices Diagnostic Bulb */}
          <div 
            className="flex items-center cursor-help group/diag relative"
            title={
              apiStatus.fiat === 'success' 
                ? "Fiat: Synced via Server Proxy (FCS API active)" 
                : apiStatus.fiat === 'fetching' 
                  ? "Fiat: Requesting latest quotes..." 
                  : `Fiat: Using local simulated fallback. ${apiStatus.lastError || 'FCS key not configured.'}`
            }
          >
            <span className="text-[8px] font-mono tracking-wider text-text-muted/70 uppercase mr-1.5 hidden md:inline">FOREX/INDICES</span>
            <span className="relative flex h-2 w-2">
              {apiStatus.fiat === 'fetching' && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              )}
              {apiStatus.fiat === 'success' && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                apiStatus.fiat === 'success' 
                  ? 'bg-pool-green' 
                  : (apiStatus.fiat === 'fetching' ? 'bg-blue-400' : (apiStatus.fiat === 'error' ? 'bg-rose-500' : 'bg-amber-400'))
              }`}></span>
            </span>
            
            {/* Warning or simulate text label */}
            {(apiStatus.fiat === 'fallback' || apiStatus.fiat === 'error') && (
              <span className="ml-1 text-[7.5px] font-black text-amber-500/80 border border-amber-500/20 px-0.5 rounded leading-none uppercase">
                SIM
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="bg-primary/80 backdrop-blur-xl border-b border-premium-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[60px]">
            <div className="flex items-center space-x-4">
              <Link to="/" className="flex items-center space-x-2.5 group">
                <div className="relative w-11 h-11 flex items-center justify-center">
                  <img 
                    src={LOGO_URL} 
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform" 
                    alt=""
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-lg md:text-xl font-display font-medium tracking-tighter leading-none">
                    <span className="text-text">TRADE</span><span className="text-pool-green">POOL</span>
                  </span>
                  <span className="mono-label !text-[8.5px] leading-none mt-0.5">Architects of Capital</span>
                </div>
              </Link>

            {liveSession?.active && (
              <a 
                href={liveSession.link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="hidden sm:flex items-center space-x-1.5 bg-red-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider animate-pulse shadow-lg shadow-red-500/30"
              >
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                <span>Live Now</span>
              </a>
            )}
          </div>

            <div className="hidden md:flex items-center space-x-10">
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-full bg-subtle border border-premium-border text-text-muted hover:text-text transition-all hover:scale-110 active:scale-95"
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>

              {NAV_LINKS.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`mono-label !text-[11px] transition-all hover:text-text ${
                    isActive(link.path) ? 'text-accent' : 'text-text-muted'
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              {user ? (
                <div className="relative" ref={menuRef}>
                  <button 
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-3 bg-subtle hover:bg-premium-border px-3 py-1.5 rounded-full border border-premium-border transition-all group"
                  >
                    <div className="w-7 h-7 rounded-full overflow-hidden border border-accent/20">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-full h-full bg-accent/10 flex items-center justify-center text-accent">
                          <UserIcon className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-text-muted group-hover:text-text">
                      {user.displayName?.split(' ')[0] || 'User'}
                    </span>
                  </button>

                  <AnimatePresence>
                    {showUserMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-3 w-56 bg-dark-card backdrop-blur-2xl border border-premium-border rounded-xl shadow-2xl overflow-hidden py-2"
                      >
                        <Link 
                          to="/profile" 
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center space-x-3 px-5 py-4 hover:bg-subtle text-text-muted hover:text-text transition-all group border-b border-premium-border"
                        >
                          <UserIcon className="w-4 h-4 text-accent" />
                          <span className="text-[10px] font-black uppercase tracking-widest">My Profile</span>
                        </Link>
                        <Link 
                          to="/settings" 
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center space-x-3 px-5 py-4 hover:bg-subtle text-text-muted hover:text-text transition-all group border-b border-premium-border"
                        >
                          <Settings className="w-4 h-4 text-accent" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Account Settings</span>
                        </Link>
                        <Link 
                          to="/my-courses" 
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center space-x-3 px-5 py-4 hover:bg-subtle text-text-muted hover:text-accent transition-all group border-b border-premium-border"
                        >
                          <BookOpen className="w-4 h-4 text-accent" />
                          <span className="text-[10px] font-black uppercase tracking-widest">My Courses</span>
                        </Link>
                        {isAdmin && (
                          <Link 
                            to="/admin" 
                            onClick={() => setShowUserMenu(false)}
                            className="flex items-center space-x-3 px-5 py-4 hover:bg-subtle text-text-muted hover:text-accent transition-all group border-b border-premium-border"
                          >
                            <Settings className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Admin Console</span>
                          </Link>
                        )}
                        <button 
                          onClick={() => { logout(); setShowUserMenu(false); }}
                          className="w-full flex items-center space-x-3 px-5 py-4 hover:bg-red-500/10 text-text-muted hover:text-red-500 transition-all group"
                        >
                          <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Sign Out</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <button
                    onClick={login}
                    className="bg-accent text-primary px-5 py-1.5 rounded-full mono-label !text-[10px] hover:brightness-110 transition-all shadow-lg shadow-accent/5"
                  >
                    Free Access
                  </button>
                  <Link
                    to="/forgot-password"
                    className="mono-label !text-[8px] text-text-muted hover:text-accent transition-colors mt-1"
                  >
                    Restore Credentials
                  </Link>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-4 md:hidden">
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-md hover:bg-subtle transition-colors text-text-muted hover:text-text"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-md hover:bg-subtle transition-colors text-text"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
        </div>
      </div>
    </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-primary border-t border-premium-border overflow-hidden"
          >
            <div className="px-4 py-6 space-y-4">
              {liveSession?.active && (
                <a 
                  href={liveSession.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between bg-red-600 text-white px-5 py-4 rounded-xl animate-pulse"
                >
                  <div className="flex items-center space-x-3">
                    <Radio className="w-5 h-5" />
                    <span className="font-bold tracking-tight">LIVE SESSION IN PROGRESS</span>
                  </div>
                  <ChevronRight className="w-5 h-5" />
                </a>
              )}
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`block text-lg font-bold uppercase tracking-widest ${
                    isActive(link.path) ? 'text-accent' : 'text-text-muted'
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              <div className="pt-4 border-t border-premium-border">
                {user ? (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 px-1">
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-accent/30">
                        {user.photoURL ? (
                          <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-accent/20 flex items-center justify-center text-accent">
                            <UserIcon className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-text font-black text-sm uppercase tracking-wider">{user.displayName || 'User'}</div>
                        <div className="text-text-muted text-[10px] uppercase tracking-widest">{isAdmin ? 'Administrator' : 'Student'}</div>
                      </div>
                    </div>
                    
                    <Link
                      to="/profile"
                      onClick={() => setIsOpen(false)}
                      className="block bg-subtle text-text px-5 py-4 rounded-xl font-black uppercase tracking-widest text-sm border border-premium-border"
                    >
                      My Profile
                    </Link>

                    <Link
                      to="/settings"
                      onClick={() => setIsOpen(false)}
                      className="block bg-subtle text-text px-5 py-4 rounded-xl font-black uppercase tracking-widest text-sm border border-premium-border"
                    >
                      Account Settings
                    </Link>

                    <Link
                      to="/my-courses"
                      onClick={() => setIsOpen(false)}
                      className="block bg-subtle text-accent px-5 py-4 rounded-xl font-black uppercase tracking-widest text-sm border border-accent/20"
                    >
                      My Courses
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setIsOpen(false)}
                        className="block bg-white/5 text-accent px-5 py-4 rounded-xl font-black uppercase tracking-widest text-sm border border-accent/20"
                      >
                        Admin Console
                      </Link>
                    )}

                    <button
                      onClick={() => { logout(); setIsOpen(false); }}
                      className="w-full text-left bg-red-500/10 text-red-500 px-5 py-4 rounded-xl font-black uppercase tracking-widest text-sm border border-red-500/20"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <button
                      onClick={() => { login(); setIsOpen(false); }}
                      className="w-full bg-accent text-primary px-5 py-4 rounded-xl font-black uppercase tracking-widest text-sm shadow-[0_0_20px_rgba(34,197,94,0.2)]"
                    >
                      Join Free
                    </button>
                    <Link
                      to="/forgot-password"
                      onClick={() => setIsOpen(false)}
                      className="block text-center text-text-muted hover:text-accent transition-colors text-[10px] font-black uppercase tracking-widest"
                    >
                      Forgot Password?
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
