import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, ChevronDown, MessageSquare, Plus, Globe, ShieldCheck, CreditCard, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState<'all' | 'platform' | 'trading' | 'billing'>('all');
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      category: 'platform',
      q: "How do I access my courses after purchase?",
      a: "Once your payment is confirmed, courses are instantly unlocked in your 'Dashboard'. You can access them 24/7 from any device with an active internet connection."
    },
    {
      category: 'trading',
      q: "Do I need prior experience to join?",
      a: "No. Our 'Beginner Track' is designed specifically for those with zero knowledge. We start from the absolute basics of chart reading and progress to advanced SMC strategies."
    },
    {
      category: 'billing',
      q: "What payment methods do you accept?",
      a: "We accept all major credit/debit cards, UPI (for Indian students), and selected cryptocurrencies like USDT for international members."
    },
    {
      category: 'platform',
      q: "Is there a community group for students?",
      a: "Yes! Every member gets access to our private Discord/Telegram community where mentors provide live analysis and answer student queries daily."
    },
    {
      category: 'trading',
      q: "Can I trade on my phone?",
      a: "While you can monitor trades on your phone, we strongly recommend using a laptop/PC with TradingView for proper technical analysis during our educational modules."
    },
    {
      category: 'billing',
      q: "Is there a refund policy?",
      a: "Due to the digital nature of our content, we do not offer refunds once a course has been accessed. We encourage you to watch our free lessons before committing to a paid mentorship."
    }
  ];

  const filteredFaqs = activeCategory === 'all' 
    ? faqs 
    : faqs.filter(f => f.category === activeCategory);

  return (
    <div className="bg-primary min-h-screen pt-32 pb-24 relative overflow-hidden text-white">
      <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
      
      <div className="max-w-4xl mx-auto px-4 relative z-10">
        {/* Header */}
        <section className="text-center mb-24">
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
           >
              <div className="inline-flex items-center space-x-3 px-4 py-1.5 border border-white/10 bg-white/5 backdrop-blur-md rounded-full text-accent mb-8 italic">
                <HelpCircle className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em]">Support Protocol</span>
              </div>
              <h1 className="text-6xl md:text-8xl font-display font-black text-white mb-8 tracking-tight italic uppercase">
                FREQUENTLY ASKED <br/><span className="text-accent">QUESTIONS</span>
              </h1>
              <p className="text-gray-400 text-xl font-body max-w-2xl mx-auto leading-relaxed">Everything you need to know about the TradePool ecosystem and our institutional education tracks.</p>
           </motion.div>
        </section>

        {/* Categories */}
        <div className="flex bg-white/5 border border-white/10 p-2 rounded-xl mb-16 backdrop-blur-md">
           {[
             { id: 'all', label: 'All Intel', icon: Globe },
             { id: 'platform', label: 'Terminal', icon: MessageSquare },
             { id: 'trading', label: 'Strategy', icon: ShieldCheck },
             { id: 'billing', label: 'Capital', icon: CreditCard }
           ].map((cat) => (
             <button
               key={cat.id}
               onClick={() => { setActiveCategory(cat.id as any); setOpenIndex(null); }}
               className={`flex-1 flex items-center justify-center space-x-3 py-4 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${
                 activeCategory === cat.id 
                 ? 'bg-accent text-primary shadow-[0_0_20px_rgba(234,179,8,0.2)]' 
                 : 'text-gray-500 hover:text-white'
               }`}
             >
               <cat.icon className="w-4 h-4" />
               <span className="hidden sm:inline italic">{cat.label}</span>
             </button>
           ))}
        </div>

        {/* FAQ List */}
        <div className="space-y-6">
           {filteredFaqs.map((faq, i) => (
             <div key={i} className="premium-card overflow-hidden group">
                <button
                   onClick={() => setOpenIndex(openIndex === i ? null : i)}
                   className="w-full px-10 py-8 flex items-center justify-between text-left transition-colors duration-300"
                >
                   <span className={`font-display font-black text-2xl uppercase italic tracking-tight transition-colors duration-300 ${openIndex === i ? 'text-accent' : 'text-white'}`}>
                      {faq.q}
                   </span>
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-500 ${openIndex === i ? 'bg-accent border-accent rotate-180 text-primary' : 'bg-white/5 border-white/10 text-gray-500'}`}>
                      <ChevronDown className="w-5 h-5" />
                   </div>
                </button>
                <AnimatePresence>
                   {openIndex === i && (
                     <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-10 pb-10"
                     >
                        <div className="pt-8 border-t border-white/5">
                           <p className="text-gray-400 leading-relaxed text-lg font-body">
                              {faq.a}
                           </p>
                        </div>
                     </motion.div>
                   )}
                </AnimatePresence>
             </div>
           ))}
        </div>

        {/* Still Have Questions? */}
        <div className="mt-32 premium-card p-12 md:p-20 text-center relative overflow-hidden bg-black border-accent/20">
           <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
           <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 blur-[120px] rounded-full"></div>
           
           <div className="relative z-10">
              <span className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-8 block italic">Support Desk</span>
              <h3 className="text-4xl md:text-5xl font-display font-black text-white italic mb-6 uppercase tracking-tight">STILL HAVE <span className="text-accent">ENQUIRIES?</span></h3>
              <p className="text-gray-400 text-lg mb-12 max-w-xl mx-auto font-body leading-relaxed">If you cannot find the intelligence you require, our elite support desk is standing by to assist your transition.</p>
              
              <div className="flex flex-wrap justify-center gap-8">
                <a href="mailto:support@tradepoolacademy.com" className="px-14 py-6 bg-accent text-primary rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white hover:scale-105 transition-all shadow-[0_0_30px_rgba(234,179,8,0.2)]">
                  Open Support Ticket
                </a>
                <Link to="/contact" className="px-14 py-6 border border-white/20 text-white rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white/5 transition-all">
                  Contact The Desk
                </Link>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
