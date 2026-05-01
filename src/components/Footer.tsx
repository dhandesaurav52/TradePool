import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube, Phone, Mail } from 'lucide-react';
import Disclaimer from './Disclaimer';
import { LOGO_URL } from '../constants';

export default function Footer() {
  return (
    <footer className="bg-primary text-gray-400 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-16">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex flex-col mb-8 group max-w-fit">
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-white flex items-center justify-center rounded-2xl p-2 shadow-[0_0_40px_rgba(255,255,255,0.1)]">
                  <img 
                    src={LOGO_URL} 
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform" 
                    alt=""
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-4xl font-display font-black text-white tracking-tighter leading-none italic uppercase">
                    TRADE<span className="text-accent">POOL</span>
                  </span>
                  <span className="text-xs text-gray-500 uppercase tracking-[0.4em] font-black leading-none mt-2">ACADEMY</span>
                </div>
              </div>
            </Link>
            <p className="text-sm leading-relaxed mb-6">
              Empowering individuals with real-world trading skills. Master technical analysis and strategies with professional guidance.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="hover:text-accent transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="hover:text-accent transition-colors"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="hover:text-accent transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="hover:text-accent transition-colors"><Youtube className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-6">Resources</h4>
            <ul className="space-y-4 text-sm">
              <li><Link to="/courses" className="hover:text-accent transition-colors">Premium Courses</Link></li>
              <li><Link to="/education" className="hover:text-accent transition-colors">Trading Education</Link></li>
              <li><Link to="/blog" className="hover:text-accent transition-colors">Trading Blog</Link></li>
              <li><Link to="/faq" className="hover:text-accent transition-colors">Student FAQ</Link></li>
              <li><Link to="/careers" className="hover:text-accent transition-colors">Careers</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-bold mb-6">Legal & Trust</h4>
            <ul className="space-y-4 text-sm">
              <li><Link to="/disclaimer" className="hover:text-accent transition-colors text-red-400">Risk Disclaimer</Link></li>
              <li><Link to="/terms" className="hover:text-accent transition-colors">Terms of Service</Link></li>
              <li><Link to="/privacy" className="hover:text-accent transition-colors">Privacy Policy</Link></li>
              <li><Link to="/about" className="hover:text-accent transition-colors">Who We Are</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors">Support Center</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold mb-6">Stay Connected</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-accent" />
                <span className="truncate">info@tradepoolacademy.com</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-accent" />
                <span>Global Support Available</span>
              </li>
              <li className="pt-4">
                <Link to="/admin" className="text-[10px] text-gray-700 hover:text-accent uppercase font-black tracking-widest border border-white/5 px-3 py-2 rounded-lg">Staff Login</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-12 text-center">
          <Disclaimer variant="footer" />
          <p className="text-xs mt-8">
            &copy; {new Date().getFullYear()} Tradepool Academy. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
