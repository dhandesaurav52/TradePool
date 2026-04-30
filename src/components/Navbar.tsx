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
    
    // Periodically check
    const interval = setInterval(checkLive, 10000); // 10 seconds is enough for settings
    return () => clearInterval(interval);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-primary text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="relative w-10 h-10 flex items-center justify-center">
                <img 
                  src={LOGO_URL} 
                  className="w-full h-full object-contain group-hover:scale-110 transition-transform" 
                  alt=""
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="text-xl md:text-2xl font-display font-black tracking-tighter leading-none flex items-baseline">
                <span className="text-white">TRADE</span><span className="text-whatsapp">POOL</span>
                <span className="text-[10px] text-accent ml-1.5 hidden lg:inline-block uppercase tracking-[0.2em] font-black">ACADEMY</span>
              </span>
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
          <div className="hidden md:flex items-center space-x-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-sm font-medium transition-colors hover:text-accent ${
                  isActive(link.path) ? 'text-accent' : 'text-gray-300'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/courses"
              className="bg-accent text-primary px-5 py-2 rounded-full text-sm font-bold hover:bg-accent/90 transition-all transform hover:scale-105"
            >
              Enroll Now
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
