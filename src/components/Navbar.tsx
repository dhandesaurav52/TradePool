import { Link, useLocation } from 'react-router-dom';
import { Menu, X, BookOpen, MessageSquare, Info, Phone, Radio, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Disclaimer from './Disclaimer';
import { storage } from '../lib/storage';
import { STORAGE_KEYS, LOGO_URL } from '../constants';

const NAV_LINKS = [
  { name: 'Home', path: '/', icon: null },
  { name: 'Courses', path: '/courses', icon: BookOpen },
  { name: 'About', path: '/about', icon: Info },
  { name: 'Blog', path: '/blog', icon: MessageSquare },
  { name: 'Contact', path: '/contact', icon: Phone },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [liveSession, setLiveSession] = useState<{ active: boolean; link: string; title: string } | null>(null);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const marketData = [
    { pair: "BTC/USD", price: "64,280", change: "+1.93%", up: true },
    { pair: "GBP/USD", price: "1.2654", change: "+0.08%", up: true },
    { pair: "DXY", price: "104.38", change: "-0.21%", up: false },
    { pair: "ETH/USD", price: "3,140", change: "+2.15%", up: true },
    { pair: "XAU/USD", price: "2,318.40", change: "+0.64%", up: true },
    { pair: "EUR/USD", price: "1.0847", change: "-0.12%", up: false },
  ];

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
      <div className="bg-black/90 border-b border-white/5 py-2 overflow-hidden backdrop-blur-md">
        <div className="flex animate-ticker whitespace-nowrap">
          {[...marketData, ...marketData].map((item, i) => (
            <div key={i} className="flex items-center space-x-4 px-8 border-r border-white/5">
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{item.pair}</span>
              <span className="text-[10px] font-bold text-white">{item.price}</span>
              <span className={`text-[10px] font-black ${item.up ? 'text-green-500' : 'text-red-500'}`}>
                {item.change}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-primary/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-6">
              <Link to="/" className="flex items-center space-x-3 group">
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <img 
                    src={LOGO_URL} 
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform" 
                    alt=""
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl md:text-3xl font-display font-black tracking-tighter leading-none">
                    <span className="text-white">TRADE</span><span className="text-accent">POOL</span>
                  </span>
                  <span className="text-[8px] text-gray-500 uppercase tracking-[0.4em] font-black leading-none mt-1">ACADEMY</span>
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

          {/* Desktop Links */}
          <div className="hidden md:flex items-center space-x-10">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:text-accent ${
                  isActive(link.path) ? 'text-accent' : 'text-white/60'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/courses"
              className="bg-accent text-primary px-8 py-3 rounded-md text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-primary transition-all shadow-[0_0_20px_rgba(234,179,8,0.2)]"
            >
              Join Free
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md hover:bg-white/10 transition-colors"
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
            className="md:hidden bg-primary border-t border-white/10 overflow-hidden"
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
                  className={`block text-lg font-medium ${
                    isActive(link.path) ? 'text-accent' : 'text-gray-300'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/courses"
                onClick={() => setIsOpen(false)}
                className="block bg-accent text-primary px-5 py-3 rounded-xl text-center font-bold"
              >
                Enroll Now
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
