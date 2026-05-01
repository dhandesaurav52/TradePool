import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, Send, Mail, Phone, MapPin, CheckCircle } from 'lucide-react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS, WHATSAPP_LINK, TELEGRAM_LINK } from '../constants';
import { Enquiry } from '../types';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = Date.now().toString();
    const newEnquiry: Enquiry = {
      id,
      ...formData,
      date: new Date().toISOString()
    };
    await storage.saveItem(STORAGE_KEYS.ENQUIRIES, id, newEnquiry);
    setSubmitted(true);
    setFormData({ name: '', email: '', phone: '', message: '' });
    
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="bg-primary min-h-screen pt-32 pb-24 relative overflow-hidden text-white">
      <div className="absolute inset-0 bg-premium-grid opacity-20 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-start">
          {/* Info */}
          <div className="space-y-16">
            <div>
              <div className="inline-block px-4 py-1.5 border border-white/10 bg-white/5 backdrop-blur-md rounded-full text-accent font-black text-[10px] uppercase tracking-[0.3em] mb-8 italic">
                Get in Touch
              </div>
              <h1 className="text-6xl md:text-8xl font-display font-black text-white mb-8 italic tracking-tight">
                Connect With <span className="text-accent underline underline-offset-8 decoration-accent/20">The Desk</span>
              </h1>
              <p className="text-gray-400 leading-relaxed text-xl font-body">
                Have questions about our curriculum or community? We're here to help you start your trading journey on the right foot.
              </p>
            </div>

            <div className="space-y-10">
              <div className="flex items-center space-x-8 group">
                <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                  <MessageCircle className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-display font-black text-white text-xl uppercase italic tracking-tight">WhatsApp Support</h4>
                  <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="text-sm text-gray-500 hover:text-accent font-black uppercase tracking-widest mt-1 block">Join Group Chat</a>
                </div>
              </div>

              <div className="flex items-center space-x-8 group">
                <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                  <Send className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-display font-black text-white text-xl uppercase italic tracking-tight">Telegram Community</h4>
                  <a href={TELEGRAM_LINK} target="_blank" rel="noreferrer" className="text-sm text-gray-500 hover:text-accent font-black uppercase tracking-widest mt-1 block">Get Live Alerts</a>
                </div>
              </div>

              <div className="flex items-center space-x-8 group">
                <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                  <Mail className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-display font-black text-white text-xl uppercase italic tracking-tight">Email Us</h4>
                  <p className="text-sm text-gray-500 font-black uppercase tracking-widest mt-1">info@tradepoolacademy.com</p>
                </div>
              </div>

              <div className="pt-12 border-t border-white/5">
                 <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] mb-8 italic">Response Expectations</h4>
                 <div className="space-y-4">
                    <div className="flex items-center space-x-4 text-xs font-bold uppercase tracking-widest text-gray-500">
                       <CheckCircle className="w-4 h-4 text-accent" />
                       <span>Standard Enquiries: 12-24 hours</span>
                    </div>
                    <div className="flex items-center space-x-4 text-xs font-bold uppercase tracking-widest text-gray-500">
                       <CheckCircle className="w-4 h-4 text-accent" />
                       <span>Technical Issues: 4-6 hours</span>
                    </div>
                    <div className="flex items-center space-x-4 text-xs font-bold uppercase tracking-widest text-accent italic">
                       <CheckCircle className="w-4 h-4" />
                       <span>VIP Mentorship: Instant via Discord</span>
                    </div>
                 </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="premium-card p-10 md:p-16 relative overflow-hidden">
            <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
            
            <AnimatePresence>
              {submitted && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10 bg-black/95 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center p-12 text-center"
                >
                  <div className="w-24 h-24 bg-accent rounded-full flex items-center justify-center mb-10 shadow-[0_0_50px_rgba(234,179,8,0.3)]">
                    <CheckCircle className="w-12 h-12 text-primary" />
                  </div>
                  <h3 className="text-4xl font-display font-black text-white mb-4 uppercase italic">Transmission Received</h3>
                  <p className="text-gray-400 text-lg mb-12">The desk has been notified. We will reach out shortly.</p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="text-accent font-black uppercase tracking-[0.3em] text-[10px] hover:text-white transition-colors"
                  >
                    Send New Message
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] italic">Full Name</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-md px-6 py-5 text-white focus:outline-none focus:border-accent transition-all font-body text-lg"
                    placeholder="Trader ID"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] italic">Email Address</label>
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-md px-6 py-5 text-white focus:outline-none focus:border-accent transition-all font-body text-lg"
                    placeholder="Terminal Email"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] italic">Phone Number</label>
                <input
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-md px-6 py-5 text-white focus:outline-none focus:border-accent transition-all font-body text-lg"
                  placeholder="+91 MOBILE"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] italic">Intelligence / Enquiry</label>
                <textarea
                  required
                  rows={6}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-md px-6 py-5 text-white focus:outline-none focus:border-accent transition-all resize-none font-body text-lg"
                  placeholder="Tell us about your trading goals..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-accent text-primary py-6 rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white transition-all shadow-[0_0_30px_rgba(234,179,8,0.2)] active:scale-[0.98]"
              >
                Send Intelligence
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
