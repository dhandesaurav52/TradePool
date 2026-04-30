import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube, Phone, Mail } from 'lucide-react';
import Disclaimer from './Disclaimer';
import { LOGO_URL } from '../constants';

export default function Footer() {
  return (
    <footer className="bg-primary text-gray-400 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center space-x-3 mb-6 group">
              <div className="w-12 h-12 bg-white/5 rounded-xl p-2 flex items-center justify-center">
                <img 
                  src={LOGO_URL} 
                  className="w-full h-full object-contain group-hover:scale-110 transition-transform" 
                  alt=""
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="text-3xl font-display font-black text-white tracking-tighter">
                TRADE<span className="text-whatsapp">POOL</span>
              </span>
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
            <h4 className="text-white font-bold mb-6">Quick Links</h4>
            <ul className="space-y-4 text-sm">
              <li><Link to="/" className="hover:text-accent transition-colors">Home</Link></li>
              <li><Link to="/courses" className="hover:text-accent transition-colors">Courses</Link></li>
              <li><Link to="/about" className="hover:text-accent transition-colors">About Us</Link></li>
              <li><Link to="/blog" className="hover:text-accent transition-colors">Trading Blog</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Courses */}
          <div>
            <h4 className="text-white font-bold mb-6">Popular Skills</h4>
            <ul className="space-y-4 text-sm">
              <li><span className="hover:text-accent transition-colors cursor-default">Technical Analysis</span></li>
              <li><span className="hover:text-accent transition-colors cursor-default">Price Action</span></li>
              <li><span className="hover:text-accent transition-colors cursor-default">Risk Management</span></li>
              <li><span className="hover:text-accent transition-colors cursor-default">Trading Discipline</span></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold mb-6">Support</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-accent" />
                <span>info@tradepoolacademy.com</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-accent" />
                <span>+91 98765 43210</span>
              </li>
              <li className="pt-4">
                <Link to="/admin" className="text-xs text-gray-600 hover:text-gray-400">Admin Login</Link>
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
