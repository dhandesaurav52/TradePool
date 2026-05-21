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
    const fetchData = async (forceRefresh = false) => {
      const data = await storage.get<LandingPageSection>(STORAGE_KEYS.ABOUT_SECTIONS, forceRefresh);
      setSections(data.sort((a, b) => a.order - b.order));
      setLoading(false);
    };
    fetchData();

    const handleDbSeeded = () => {
      fetchData(true);
    };

    window.addEventListener('db-seeded', handleDbSeeded);
    return () => {
      window.removeEventListener('db-seeded', handleDbSeeded);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-primary min-h-screen relative overflow-hidden text-text">
      <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
      
      {/* 1. Hero Section */}
      <section className="relative pt-56 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-block px-4 py-1.5 border border-premium-border bg-subtle backdrop-blur-md rounded-full mb-10">
              <span className="text-accent mono-label">Established 2021</span>
            </div>
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-display font-medium text-text mb-8 tracking-tighter uppercase leading-[0.9] break-words">
              Legacy <span className="text-pool-green underline decoration-pool-green/20 underline-offset-8">Pool</span>
            </h1>
            <p className="text-text-muted text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed font-sans">
              We are traders first. Built on real market experience, institutional-grade strategies, and a vision for consistent profitability.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. Brand Overview & Identity */}
      <section className="section-padding relative">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-12"
            >
              <div>
                <span className="mono-label !text-accent mb-4 block">Our Identity</span>
                <h2 className="text-4xl md:text-5xl font-display font-medium text-text mb-8 uppercase tracking-tighter leading-[0.9]">No Noise. <br/><span className="text-text-muted">Pure Signal.</span></h2>
                <p className="text-text-muted text-lg leading-relaxed font-sans">
                  TradePool Academy is not just an education platform; it's a trading-focused identity. We believe in <span className="text-text font-semibold underline decoration-accent/30 underline-offset-4">real market experience</span>, not fake screenshots or marketing hype.
                </p>
              </div>
              
              <div className="space-y-6">
                {[
                  { icon: Zap, title: "Active Trading Focus", text: "We concentrate exclusively on active trading, not long-term investing or portfolio management." },
                  { icon: ShieldAlert, title: "Anti-Influence", text: "No 'signal selling', no 'guru' marketing. We share what we actually trade." },
                  { icon: Globe, title: "Global Markets", text: "From Indian Stock Market beginnings to 24/5 mastery in Forex (XAU/USD, EUR/USD, BTC/USD)." }
                ].map((item, i) => (
                  <div key={i} className="flex gap-8 p-10 premium-card">
                    <div className="w-14 h-14 bg-subtle border border-premium-border/50 rounded-2xl flex items-center justify-center group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                      <item.icon className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="font-display font-medium text-text text-xl uppercase mb-2 tracking-tight">{item.title}</h4>
                      <p className="text-sm text-text-muted leading-relaxed font-sans">{item.text}</p>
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
              <div className="aspect-[4/5] rounded-[3rem] overflow-hidden border border-premium-border/50 relative group">
                <img 
                  src="https://images.unsplash.com/photo-1611974714658-75d4f11a83e9?q=80&w=2070&auto=format&fit=crop" 
                  alt="Market Analysis" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-all duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary via-transparent to-transparent"></div>
              </div>
              <div className="absolute -bottom-12 -left-12 premium-card p-10 max-w-xs md:block hidden border-accent/20">
                 <h4 className="text-accent font-black uppercase text-[10px] tracking-[0.3em] mb-4 italic">The Foundation</h4>
                 <p className="text-text-muted font-bold text-base leading-relaxed">Founded in 2021, evolving through the Indian Stock Market into global Forex dominance.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Mission & Vision */}
      <section className="section-padding relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <motion.div 
              whileHover={{ y: -5 }}
              className="premium-card p-16 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-premium-grid opacity-5"></div>
              <div className="w-16 h-16 bg-subtle border border-premium-border/50 rounded-2xl flex items-center justify-center mb-10 shadow-lg group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                <Target className="w-8 h-8" />
              </div>
              <h3 className="text-3xl font-display font-medium text-text mb-6 uppercase tracking-tight">Our Mission</h3>
              <p className="text-text-muted leading-relaxed text-lg font-sans">
                To help traders understand the market deeply and trade with confidence using structured, real-world strategies that we actually use in our daily sessions.
              </p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-accent p-16 rounded-3xl relative overflow-hidden group shadow-2xl shadow-accent/20"
            >
              <div className="w-16 h-16 bg-primary/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-10 shadow-xl group-hover:scale-110 transition-transform duration-500">
                <Lightbulb className="w-8 h-8 text-primary dark:text-primary" />
              </div>
              <h3 className="text-3xl font-display font-medium text-primary mb-6 uppercase tracking-tight">Our Vision</h3>
              <p className="text-primary/90 leading-relaxed text-lg font-medium">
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
            <h2 className="text-3xl md:text-5xl font-display font-semibold text-text uppercase mb-4 tracking-tight">The Trade<span className="text-pool-green underline decoration-pool-green/20 underline-offset-8">Pool</span> Protocol</h2>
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
                <h4 className="text-xl font-display font-semibold text-text mb-3 uppercase tracking-tight">{item.title}</h4>
                <p className="text-text-muted text-sm leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Our Journey timeline */}
      <section className="py-32 relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-24">
            <span className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-4 block italic">Since 2021</span>
            <h2 className="text-3xl md:text-5xl font-display font-semibold text-text uppercase tracking-tight">The <span className="text-pool-green underline decoration-pool-green/20 underline-offset-8">Evolution</span></h2>
          </div>

          <div className="space-y-20 max-w-5xl mx-auto relative">
            <div className="absolute left-[19px] md:left-1/2 top-0 bottom-0 w-px bg-premium-border md:-ml-px"></div>
            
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
                        <span className="text-accent font-bold text-3xl mb-3 block">{step.year}</span>
                        <h4 className="text-2xl font-display font-semibold text-text uppercase mb-3">{step.event}</h4>
                        <p className="text-text-muted leading-relaxed text-base">{step.detail}</p>
                     </div>
                   )}
                </div>
                
                <div className="w-10 h-10 rounded-full bg-accent absolute left-0 md:left-1/2 md:-ml-5 top-0 ring-[8px] ring-primary z-20 flex items-center justify-center shadow-lg shadow-accent/20">
                   <div className="w-2.5 h-2.5 bg-primary rounded-full"></div>
                </div>

                <div className="md:w-1/2 flex items-center px-12 order-3 md:order-2">
                   {i % 2 === 0 && (
                     <div className="text-left">
                        <span className="text-accent font-bold text-3xl mb-3 block">{step.year}</span>
                        <h4 className="text-2xl font-display font-semibold text-text uppercase mb-3">{step.event}</h4>
                        <p className="text-text-muted leading-relaxed text-base">{step.detail}</p>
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
          <div className="premium-card p-16 md:p-32 text-center relative overflow-hidden group border-accent/20">
            <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent"></div>
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-accent/5 blur-[120px] rounded-full group-hover:bg-accent/10 transition-all duration-1000"></div>
            
            <div className="relative z-10">
              <span className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-8 block italic">Join The Network</span>
              <h2 className="text-4xl md:text-6xl font-display font-semibold text-text mb-10 tracking-tight leading-[1.1] uppercase">READY TO TRADE <br/><span className="text-accent underline underline-offset-8 decoration-accent/20">WITH LOGIC?</span></h2>
              <p className="text-text-muted text-xl font-sans mb-16 max-w-3xl mx-auto leading-relaxed">
                Join TradePool Academy and start your journey towards becoming a confident and disciplined trader. No false promises—only market mechanics.
              </p>
              
              <div className="flex flex-wrap justify-center gap-6">
                <Link to="/contact" className="px-12 py-5 bg-accent text-primary rounded-full text-[11px] font-bold uppercase tracking-wider hover:brightness-110 transition-all shadow-lg shadow-accent/20">
                  Connect with the Desk
                </Link>
                <Link to="/contact" className="px-12 py-5 border border-premium-border text-text rounded-full text-[11px] font-bold uppercase tracking-wider hover:bg-premium-border transition-all">
                  Contact Desk
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Render Dynamic Sections if they exist (at bottom) */}
      {sections.map((section) => {
        if (!section.isVisible) return null;
        const accentColor = section.accentColor || '#22c55e';
        const fontClass = section.fontFamily ? `font-${section.fontFamily}` : '';
        const sectionStyle = { '--section-accent': accentColor } as React.CSSProperties;

        return (
          <div key={section.id} style={sectionStyle} className={fontClass}>
             {/* Simple rendering for about sections, can be expanded to full LandingPageSection renderer if needed */}
             <section className="section-padding relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4">
                   <div className="text-center mb-16">
                      <h2 className="text-4xl md:text-6xl font-display font-medium text-text mb-6 uppercase tracking-tighter">{section.title}</h2>
                      <p className="text-text-muted text-lg leading-relaxed font-sans max-w-4xl mx-auto">{section.description}</p>
                   </div>
                </div>
             </section>
          </div>
        );
      })}
    </div>
  );
}

