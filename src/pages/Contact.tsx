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
  const [error, setError] = useState<string | null>(null);

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(formData.email)) {
      setError('Please enter a valid institutional email address.');
      return;
    }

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
    <div className="bg-primary min-h-screen pt-32 pb-24 relative overflow-hidden text-text">
      <div className="absolute inset-0 bg-premium-grid opacity-20 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-start">
          {/* Info */}
          <div className="space-y-16">
            <div>
              <div className="inline-block px-4 py-1.5 border border-premium-border bg-subtle backdrop-blur-md rounded-full text-accent font-black text-[10px] uppercase tracking-[0.3em] mb-8 italic">
                Get in Touch
              </div>
              <h1 className="text-3xl md:text-5xl font-display font-medium text-text mb-8 tracking-tight uppercase leading-none">
                Connect With <span className="text-accent underline underline-offset-8 decoration-accent/20">The Desk</span>
              </h1>
              <p className="text-text leading-relaxed text-xl font-sans">
                Have questions about our curriculum or community? We're here to help you start your trading journey on the right foot.
              </p>
            </div>

            <div className="space-y-10">
              <div className="flex items-center space-x-8 group">
                <div className="w-16 h-16 bg-subtle border border-premium-border rounded-2xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                  <MessageCircle className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-display font-semibold text-text text-xl uppercase tracking-tight">WhatsApp Support</h4>
                  <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="text-sm text-text hover:text-accent font-bold uppercase tracking-widest mt-1 block">Join Group Chat</a>
                </div>
              </div>

              <div className="flex items-center space-x-8 group">
                <div className="w-16 h-16 bg-subtle border border-premium-border rounded-2xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                  <Send className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-display font-semibold text-text text-xl uppercase tracking-tight">Telegram Community</h4>
                  <a href={TELEGRAM_LINK} target="_blank" rel="noreferrer" className="text-sm text-text hover:text-accent font-bold uppercase tracking-widest mt-1 block">Get Live Alerts</a>
                </div>
              </div>

              <div className="flex items-center space-x-8 group">
                <div className="w-16 h-16 bg-subtle border border-premium-border rounded-2xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                  <Mail className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-display font-semibold text-text text-xl uppercase tracking-tight">Email Us</h4>
                  <a href="mailto:infotradepool@gmail.com" className="text-sm text-text hover:text-accent font-bold uppercase tracking-widest mt-1 block transition-colors">infotradepool@gmail.com</a>
                </div>
              </div>

              <div className="pt-12 border-t border-premium-border">
                 <h4 className="text-[10px] font-black text-text-muted uppercase tracking-[0.4em] mb-8 italic">Response Expectations</h4>
                 <div className="space-y-4">
                    <div className="flex items-center space-x-4 text-xs font-bold uppercase tracking-widest text-text-muted">
                       <CheckCircle className="w-4 h-4 text-accent" />
                       <span>Standard Enquiries: 12-24 hours</span>
                    </div>
                    <div className="flex items-center space-x-4 text-xs font-bold uppercase tracking-widest text-text-muted">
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
                  className="absolute inset-0 z-10 bg-subtle/95 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center p-12 text-center"
                >
                  <div className="w-24 h-24 bg-accent rounded-full flex items-center justify-center mb-10 shadow-[0_0_50px_rgba(34,197,94,0.3)]">
                    <CheckCircle className="w-12 h-12 text-primary" />
                  </div>
                  <h3 className="text-4xl font-display font-black text-text mb-4 uppercase italic">Transmission Received</h3>
                  <p className="text-text-muted text-lg mb-12">The desk has been notified. We will reach out shortly.</p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="text-accent font-black uppercase tracking-[0.3em] text-[10px] hover:text-text transition-colors"
                  >
                    Send New Message
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Full Name</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-subtle border border-premium-border rounded-xl px-6 py-5 text-text focus:outline-none focus:border-accent transition-all font-sans text-lg"
                    placeholder="Trader ID"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Email Address</label>
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-subtle border border-premium-border rounded-xl px-6 py-5 text-text focus:outline-none focus:border-accent transition-all font-sans text-lg"
                    placeholder="Terminal Email"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Phone Number</label>
                <input
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-subtle border border-premium-border rounded-xl px-6 py-5 text-text focus:outline-none focus:border-accent transition-all font-sans text-lg"
                  placeholder="+91 MOBILE"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Intelligence / Enquiry</label>
                <textarea
                  required
                  rows={6}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-subtle border border-premium-border rounded-xl px-6 py-5 text-text focus:outline-none focus:border-accent transition-all resize-none font-sans text-lg"
                  placeholder="Tell us about your trading goals..."
                />
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-red-500 text-[10px] font-black uppercase tracking-widest italic text-center"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                className="w-full bg-accent text-primary py-6 rounded-full text-[11px] font-bold uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-accent/10 active:scale-[0.98]"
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
