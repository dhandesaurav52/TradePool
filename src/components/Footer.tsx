import { Link } from 'react-router-dom';
import { Instagram, Youtube, Mail } from 'lucide-react';
import Disclaimer from './Disclaimer';
import { LOGO_URL } from '../constants';

export default function Footer() {
  return (
    <footer className="bg-primary text-text-muted pt-16 pb-8 border-t border-premium-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-16">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex flex-col mb-8 group max-w-fit">
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-dark-card border border-premium-border flex items-center justify-center rounded-2xl p-2 shadow-2xl">
                  <img 
                    src={LOGO_URL} 
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform" 
                    alt=""
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-3xl font-display font-medium text-text tracking-tighter leading-none uppercase">
                    TRADE<span className="text-pool-green">POOL</span>
                  </span>
                  <span className="mono-label !text-[10px] leading-none mt-2">Mastering Market Dynamics</span>
                </div>
              </div>
            </Link>
            <p className="text-sm leading-relaxed mb-6">
              Empowering individuals with real-world trading skills. Master technical analysis and strategies with professional guidance.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="hover:text-accent transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="https://www.youtube.com/playlist?list=PLKu6VJXh54BGbNlFX1jyJMXnJUiVztzJV" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Youtube className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mono-label !text-text mb-8 tracking-widest">Protocol</h4>
            <ul className="space-y-4 text-sm font-sans">
              <li><Link to="/faq" className="hover:text-accent transition-colors">Student FAQ</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="mono-label !text-text mb-8 tracking-widest">Compliance</h4>
            <ul className="space-y-4 text-sm font-sans">
              <li><Link to="/disclaimer" className="hover:text-accent transition-colors text-red-400">Risk Disclaimer</Link></li>
              <li><Link to="/terms" className="hover:text-accent transition-colors">Terms of Service</Link></li>
              <li><Link to="/privacy" className="hover:text-accent transition-colors">Privacy Policy</Link></li>
              <li><Link to="/about" className="hover:text-accent transition-colors">Who We Are</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors">Support Center</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mono-label !text-text mb-8 tracking-widest">Node Status</h4>
            <ul className="space-y-4 text-sm font-sans">
              <li className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-accent" />
                <a href="mailto:infotradepool@gmail.com" className="truncate text-text-muted hover:text-accent transition-colors">infotradepool@gmail.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-premium-border pt-12 text-center text-text-muted">
          <Disclaimer variant="footer" />
          <p className="text-xs mt-8">
            &copy; {new Date().getFullYear()} Tradepool Academy. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
