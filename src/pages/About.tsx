import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Target, Lightbulb, Users2, ShieldAlert, PlayCircle, ArrowRight, TrendingUp, Zap, Gem, Globe, ChevronRight, BarChart3, LineChart, History, Rocket } from 'lucide-react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS } from '../constants';
import { LandingPageSection } from '../types';
import { Link } from 'react-router-dom';

export default function About() {
  const [sections, setSections] = useState<LandingPageSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const data = await storage.get<LandingPageSection>(STORAGE_KEYS.ABOUT_SECTIONS);
      setSections(data.sort((a, b) => a.order - b.order));
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-primary min-h-screen relative overflow-hidden text-white">
      <div className="absolute inset-0 bg-premium-grid opacity-20 pointer-events-none"></div>
      
      {/* 1. Hero Section */}
      <section className="relative pt-48 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-block px-4 py-1.5 border border-white/10 bg-white/5 backdrop-blur-md rounded-full mb-8 italic">
              <span className="text-accent text-[10px] font-black uppercase tracking-[0.4em]">Established 2021</span>
            </div>
            <h1 className="text-6xl md:text-[9rem] font-display font-black text-white mb-10 tracking-tight leading-none uppercase italic">
              Legacy <span className="text-accent">Pool</span>
            </h1>
            <p className="text-gray-400 text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed font-body">
              We are traders first. Built on real market experience, institutional-grade strategies, and a vision for consistent profitability.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. Brand Overview & Identity */}
      <section className="py-32 relative">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-32 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-12"
            >
              <div>
                <span className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-4 block italic">Our Identity</span>
                <h2 className="text-5xl md:text-7xl font-display font-black text-white mb-8 uppercase tracking-tighter italic">No Noise. <br/><span className="text-gray-600">Pure Signal.</span></h2>
                <p className="text-gray-400 text-xl leading-relaxed font-body">
                  TradePool Academy is not just an education platform; it's a trading-focused identity. We believe in <span className="text-white font-black italic underline decoration-accent/30 underline-offset-4">real market experience</span>, not fake screenshots or marketing hype.
                </p>
              </div>
              
              <div className="space-y-6">
                {[
                  { icon: Zap, title: "Active Trading Focus", text: "We concentrate exclusively on active trading, not long-term investing or portfolio management." },
                  { icon: ShieldAlert, title: "Anti-Influence", text: "No 'signal selling', no 'guru' marketing. We share what we actually trade." },
                  { icon: Globe, title: "Global Markets", text: "From Indian Stock Market beginnings to 24/5 mastery in Forex (XAU/USD, EUR/USD, BTC/USD)." }
                ].map((item, i) => (
                  <div key={i} className="flex gap-8 p-10 premium-card hover:border-accent/40 transition-all group">
                    <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                      <item.icon className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="font-display font-black text-white text-xl uppercase italic mb-2 tracking-tight">{item.title}</h4>
                      <p className="text-sm text-gray-500 leading-relaxed font-body">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="aspect-[4/5] rounded-[3rem] overflow-hidden border border-white/10 relative group">
                <img 
                  src="https://images.unsplash.com/photo-1611974714658-75d4f11a83e9?q=80&w=2070&auto=format&fit=crop" 
                  alt="Market Analysis" 
                  className="w-full h-full object-cover grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary via-transparent to-transparent"></div>
              </div>
              <div className="absolute -bottom-12 -left-12 premium-card p-10 max-w-xs md:block hidden border-accent/20">
                 <h4 className="text-accent font-black uppercase text-[10px] tracking-[0.3em] mb-4 italic">The Foundation</h4>
                 <p className="text-white font-bold text-base leading-relaxed">Founded in 2021, evolving through the Indian Stock Market into global Forex dominance.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Mission & Vision */}
      <section className="py-32 relative h-full">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <motion.div 
              whileHover={{ y: -10 }}
              className="premium-card p-16 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
              <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-10 shadow-lg group-hover:bg-white group-hover:text-primary transition-all duration-500">
                <Target className="w-8 h-8" />
              </div>
              <h3 className="text-3xl font-display font-black text-white mb-6 uppercase italic tracking-tight">Our Mission</h3>
              <p className="text-gray-400 leading-relaxed text-xl font-body">
                To help traders understand the market deeply and trade with confidence using structured, real-world strategies that we actually use in our daily sessions.
              </p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -10 }}
              className="premium-card bg-accent p-16 relative overflow-hidden group border-none"
            >
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-10 shadow-xl group-hover:scale-110 transition-transform duration-500">
                <Lightbulb className="w-8 h-8 text-accent" />
              </div>
              <h3 className="text-3xl font-display font-black text-primary mb-6 uppercase italic tracking-tight">Our Vision</h3>
              <p className="text-primary/80 leading-relaxed text-xl font-black italic">
                To build a strong trading community where traders grow together, learn together, and achieve consistent profitability without depending on false promises.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. What Makes Us Different */}
      <section className="py-32 relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-24">
            <span className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-4 block italic">Competitive Edge</span>
            <h2 className="text-5xl md:text-8xl font-display font-black text-white uppercase italic mb-4 tracking-tighter">The TradePool <span className="text-accent">Protocol</span></h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {[
              { icon: BarChart3, title: "Precision Focus", text: "We don't trade every candlestick. We only enter when the edge is undeniable." },
              { icon: ShieldAlert, title: "Risk Safeguards", text: "Standard 1:2, 1:3, or 1:4 risk-reward ratios. We protect capital before yielding profit." },
              { icon: Gem, title: "No Gambling", text: "Eliminating the overtrading mindset. Discipline is our most valuable asset." },
              { icon: Users2, title: "Radical Transparency", text: "Real trades, real setups. No edited results or misleading performance reports." },
              { icon: TrendingUp, title: "Institutional Flow", text: "Focusing on institutional-grade levels and smart money behavior." },
              { icon: BarChart3, title: "Evolving Mastery", text: "Born in Indian Stocks, matured in global XAU/USD and FX liquidity." }
            ].map((item, i) => (
              <div key={i} className="p-12 premium-card hover:-translate-y-2 transition-all duration-500 group">
                <item.icon className="w-12 h-12 text-accent mb-8 group-hover:scale-110 transition-transform" />
                <h4 className="text-2xl font-display font-black text-white mb-4 uppercase italic tracking-tight">{item.title}</h4>
                <p className="text-gray-500 text-sm leading-relaxed font-body">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Our Journey timeline */}
      <section className="py-32 relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-32">
            <span className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-4 block italic">Since 2021</span>
            <h2 className="text-5xl md:text-8xl font-display font-black text-white uppercase italic tracking-tight">The <span className="text-accent">Evolution</span></h2>
          </div>

          <div className="space-y-24 max-w-5xl mx-auto relative">
            <div className="absolute left-[19px] md:left-1/2 top-0 bottom-0 w-px bg-white/5 md:-ml-px"></div>
            
            {[
              { year: "2021", event: "The Genesis", detail: "Started as individual traders learning, experiencing losses, and building the first layer of our disciplined system in the Indian Stock Market." },
              { year: "2022", event: "Forex Transition", detail: "Successfully transitioned into Global Forex markets, mastering XAU/USD and Major pairs via SMC and Price Action." },
              { year: "2023", event: "Academy Launch", detail: "Founded TradePool Academy to share knowledge, helping others avoid common pitfalls and trade with professional logic." },
              { year: "Today", event: "Growth & Community", detail: "Building a global network of profitable traders who share the same language of charts and discipline." }
            ].map((step, i) => (
              <div key={i} className={`flex flex-col md:flex-row gap-8 items-start relative ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                <div className="md:w-1/2 flex items-center md:justify-end px-12 order-2 md:order-1">
                   {i % 2 !== 0 && (
                     <div className="text-left md:text-right">
                        <span className="text-accent font-black text-4xl italic mb-4 block">{step.year}</span>
                        <h4 className="text-3xl font-display font-black text-white uppercase italic mb-4">{step.event}</h4>
                        <p className="text-gray-500 leading-relaxed text-lg font-body">{step.detail}</p>
                     </div>
                   )}
                </div>
                
                <div className="w-10 h-10 rounded-full bg-accent absolute left-0 md:left-1/2 md:-ml-5 top-0 ring-[12px] ring-black z-20 flex items-center justify-center shadow-[0_0_30px_rgba(234,179,8,0.4)]">
                   <div className="w-3 h-3 bg-primary rounded-full"></div>
                </div>

                <div className="md:w-1/2 flex items-center px-12 order-3 md:order-2">
                   {i % 2 === 0 && (
                     <div className="text-left">
                        <span className="text-accent font-black text-4xl italic mb-4 block">{step.year}</span>
                        <h4 className="text-3xl font-display font-black text-white uppercase italic mb-4">{step.event}</h4>
                        <p className="text-gray-500 leading-relaxed text-lg font-body">{step.detail}</p>
                     </div>
                   )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Call To Action */}
      <section className="py-48 relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="premium-card p-16 md:p-32 text-center relative overflow-hidden bg-black group border-accent/20">
            <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent"></div>
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-accent/5 blur-[120px] rounded-full group-hover:bg-accent/10 transition-all duration-1000"></div>
            
            <div className="relative z-10">
              <span className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-8 block italic">Join The Network</span>
              <h2 className="text-5xl md:text-[7rem] font-display font-black text-white mb-12 tracking-tight leading-none uppercase italic">READY TO TRADE <br/><span className="text-accent">WITH LOGIC?</span></h2>
              <p className="text-gray-400 text-xl font-body mb-16 max-w-3xl mx-auto leading-relaxed">
                Join TradePool Academy and start your journey towards becoming a confident and disciplined trader. No false promises—just pure market mechanics.
              </p>
              
              <div className="flex flex-wrap justify-center gap-8">
                <Link to="/courses" className="px-14 py-6 bg-accent text-primary rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white hover:scale-105 transition-all shadow-[0_0_30px_rgba(234,179,8,0.2)]">
                  Browse Tracks
                </Link>
                <Link to="/contact" className="px-14 py-6 border border-white/20 text-white rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white/5 transition-all">
                  Contact Desk
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Render Dynamic Sections if they exist (at bottom) */}
      {sections.length > 0 && (
        <div className="py-24 border-t border-white/5">
           {/* Dynamic sections rendered here if needed */}
        </div>
      )}
    </div>
  );
}

