import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Target, Lightbulb, Users2, ShieldAlert, PlayCircle, ArrowRight, TrendingUp, Zap, Gem, Globe, ChevronRight, BarChart3, LineChart, History, Rocket, ChevronLeft, ShieldCheck, Trophy, Radio } from 'lucide-react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS } from '../constants';
import { Testimonial, LandingPageSection, LandingMedia } from '../types';
import { Link } from 'react-router-dom';
import TestimonialCard from '../components/TestimonialCard';

function SafeImage({ src, alt, className = "w-full h-full object-cover" }: { src?: string; alt?: string; className?: string }) {
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(!src);
  }, [src]);

  if (error) {
    return (
      <div className="w-full h-full bg-subtle relative flex flex-col justify-between p-8 border border-premium-border/30 rounded-[3rem] overflow-hidden group/chart min-h-[300px]">
        <div className="absolute inset-0 bg-premium-grid opacity-[0.15]"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-transparent to-transparent"></div>
        {/* Candlestick illustration */}
        <div className="flex justify-between items-end h-48 w-full relative z-10 pt-4">
          {[40, 60, 30, 80, 50, 95, 70, 85, 60, 110, 80, 130].map((v, i) => {
            const isUp = i % 2 === 0;
            return (
              <div key={i} className="flex flex-col items-center flex-1 h-full justify-end relative mx-1">
                {/* Wick */}
                <div className="w-0.5 absolute bottom-0" style={{ height: `${v + 15}%`, backgroundColor: isUp ? '#22c55e' : '#ef4444' }} />
                {/* Body */}
                <div 
                  className="w-3 sm:w-4 rounded-sm relative z-10 transition-all duration-500 group-hover/chart:scale-y-110" 
                  style={{ 
                    height: `${v - 15 > 10 ? v - 15 : 15}%`, 
                    backgroundColor: isUp ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)',
                    boxShadow: isUp ? '0 0 10px rgba(34, 197, 94, 0.3)' : '0 0 10px rgba(239, 68, 68, 0.3)'
                  }} 
                />
              </div>
            );
          })}
        </div>
        <div className="relative z-10 space-y-2 mt-4 text-left">
          <span className="text-accent text-[9px] font-black tracking-widest uppercase block">Live Trade Pool Feed</span>
          <h4 className="text-text font-display font-medium text-lg uppercase leading-tight">Institutional Order Flow Active</h4>
          <p className="text-xs text-text-muted">Real-time market structure alignment tracking.</p>
        </div>
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt || ""} 
      className={className} 
      referrerPolicy="no-referrer"
      onError={() => setError(true)}
    />
  );
}

export default function About() {
  const [sections, setSections] = useState<LandingPageSection[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [liveSession, setLiveSession] = useState<{ active: boolean; link: string; title: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async (forceRefresh = false) => {
      try {
        const [data, t, live] = await Promise.all([
          storage.get<LandingPageSection>(STORAGE_KEYS.ABOUT_SECTIONS, forceRefresh),
          storage.get<Testimonial>(STORAGE_KEYS.TESTIMONIALS, forceRefresh),
          storage.getSettings(STORAGE_KEYS.LIVE_SESSION, forceRefresh)
        ]);
        setSections(data.sort((a, b) => a.order - b.order));
        setTestimonials(t.slice(0, 3));
        if (live) setLiveSession(live as any);
      } catch (err) {
        console.error("About page dynamic configuration error", err);
      } finally {
        setLoading(false);
      }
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

  const heroSection = sections.find(s => s.id === 'about-hero');
  const uploadedHeroMedia = heroSection?.media?.[0]?.url;

  return (
    <div className="bg-primary min-h-screen relative overflow-hidden text-text pt-24">
      <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
      
      {/* 1. Hero Section */}
      <section className="relative pt-36 pb-20 overflow-hidden">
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
            <p className="text-text-muted text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed font-sans mt-4">
              We are traders first. Built on real market experience, institutional-grade strategies, and a vision for consistent profitability.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. Brand Overview & Identity */}
      <section className="section-padding relative py-20">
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
                <SafeImage 
                  src={uploadedHeroMedia || "https://images.unsplash.com/photo-1611974714658-75d4f11a83e9?q=80&w=2070&auto=format&fit=crop"} 
                  alt="Market Analysis" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary via-transparent to-transparent pointer-events-none"></div>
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
      <section className="section-padding relative py-20">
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
      <section className="py-24 relative">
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
      <section className="py-24 relative">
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
      <section className="py-24 relative animate-[fadeIn_1s_ease-out]">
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

      {/* Render Dynamic Sections */}
      {sections.map((section) => renderSection(section, testimonials, liveSession))}
    </div>
  );
}

  function transformMediaUrl(url?: string, type: 'image' | 'video' | 'youtube' = 'image') {
    if (!url) return '';
    const trimmed = url.trim();
    if (trimmed.startsWith('data:image')) return trimmed;

    if (trimmed.includes('drive.google.com') || trimmed.includes('docs.google.com')) {
      const fileId = trimmed.match(/\/d\/([^/?\s]+)/)?.[1] || trimmed.match(/id=([^&?]+)/)?.[1];
      if (fileId) {
        if (type === 'image') {
          return `https://drive.google.com/uc?id=${fileId}`;
        } else {
          return `https://drive.google.com/file/d/${fileId}/preview`;
        }
      }
    }

    if (trimmed.includes('youtube.com') || trimmed.includes('youtu.be')) {
      const videoId = trimmed.match(/(?:v=|be\/|embed\/)([^&?/\s]+)/)?.[1];
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
    }

    return trimmed;
  }

  function renderMedia(media: LandingMedia[], style: string = 'fade') {
    if (!media || media.length === 0) return null;
    if (media.length === 1) {
      const m = media[0];
      const url = transformMediaUrl(m.url, m.type as any);
      if (!url) return <div className="w-full h-full bg-primary/10 rounded-3xl animate-pulse"></div>;

      return m.type === 'image' ? (
        <div className="w-full h-full relative group">
          <SafeImage 
            src={url} 
            alt="" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-subtle/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
        </div>
      ) : (
        <iframe 
          src={url} 
          className="w-full h-full border-0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowFullScreen 
        />
      );
    }

    return <MediaSlider media={media} style={style} transformUrl={transformMediaUrl} />;
  }

  function renderSection(section: LandingPageSection, testimonials: Testimonial[], liveSession: any) {
    if (!section.isVisible) return null;

    const accentColor = section.accentColor || '#22c55e';
    const fontClass = section.fontFamily ? `font-${section.fontFamily}` : '';
    const sectionStyle = { '--section-accent': accentColor } as React.CSSProperties;

    const renderButton = (btn: { id: string; label: string; link: string; variant?: string }) => {
      const isExternal = btn.link.startsWith('http') || btn.link.includes('t.me') || btn.link.includes('wa.me');
      let link = btn.link;
      if ((link.includes('t.me') || link.includes('wa.me')) && !link.startsWith('http')) {
        link = `https://${link}`;
      }

      const btnClass = `px-8 py-4 rounded-md text-[10px] font-black uppercase tracking-[0.2em] transform transition-all active:scale-95 inline-block ${
        btn.variant === 'primary' ? 'text-primary' :
        btn.variant === 'secondary' ? 'bg-text text-primary' : 'bg-subtle border border-premium-border text-text hover:bg-text hover:text-primary'
      }`;

      const btnStyle = btn.variant === 'primary' ? {
        backgroundColor: 'var(--section-accent)',
        boxShadow: '0 20px 40px -10px var(--section-accent)'
      } : {};

      if (isExternal) {
        return (
          <a key={btn.id} href={link} target="_blank" rel="noopener noreferrer" className={btnClass} style={btnStyle}>
            {btn.label}
          </a>
        );
      }

      return (
        <Link key={btn.id} to={link} className={btnClass} style={btnStyle}>
          {btn.label}
        </Link>
      );
    };

    switch (section.type) {
      case 'hero':
        const heroLayout = section.layout || 'side-by-side';
        return (
          <section key={section.id} style={sectionStyle} className={`relative bg-primary min-h-screen flex items-center overflow-hidden ${fontClass}`}>
            <div className="absolute inset-0 bg-premium-grid opacity-20"></div>
            
            {heroLayout === 'fullscreen-bg' && section.media && section.media.length > 0 && (
              <div className="absolute inset-0 z-0">
                {renderMedia(section.media, section.animationStyle)}
              </div>
            )}

            <div className="max-w-7xl mx-auto px-4 relative z-10 w-full py-20 md:py-24">
              <div className={`flex flex-col ${
                heroLayout === 'side-by-side' ? 'lg:flex-row items-center gap-12 md:gap-16' :
                heroLayout === 'split-reversed' ? 'lg:flex-row-reverse items-center gap-12 md:gap-16' :
                'items-center text-center'
              }`}>
                
                <motion.div 
                  initial={{ opacity: 0, x: -30 }} 
                  whileInView={{ opacity: 1, x: 0 }} 
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                  className={`${(heroLayout === 'side-by-side' || heroLayout === 'split-reversed') ? 'lg:w-1/2 text-left' : 'max-w-4xl w-full mx-auto'}`}
                >
                  <div className={`inline-flex items-center space-x-3 px-4 py-2 rounded-full border border-premium-border/50 bg-subtle backdrop-blur-md mb-8 ${heroLayout === 'centered' || heroLayout === 'fullscreen-bg' ? 'mx-auto' : ''}`}>
                     <div className="w-2 h-2 bg-[var(--section-accent)] rounded-full animate-pulse" />
                     <span className="mono-label" style={{ color: 'var(--section-accent)' }}>Academy Info</span>
                  </div>

                  <h1 className="text-3xl md:text-5xl lg:text-6xl font-display font-medium text-text tracking-tighter leading-[1.1] md:leading-[1] mb-6 md:mb-8 uppercase break-words">
                     {section.title}
                  </h1>

                  <p className={`text-base md:text-xl text-text-muted mb-8 leading-relaxed font-sans break-words ${heroLayout === 'centered' || heroLayout === 'fullscreen-bg' ? 'mx-auto max-w-2xl' : 'max-w-xl'}`}>
                     {section.description}
                  </p>

                  <div className={`flex flex-wrap items-center gap-4 mb-12 ${heroLayout === 'centered' || heroLayout === 'fullscreen-bg' ? 'justify-center' : 'justify-start'}`}>
                     {section.buttons?.map(btn => {
                        const isExternal = btn.link.startsWith('http') || btn.link.includes('t.me') || btn.link.includes('wa.me');
                        const btnClass = `px-10 py-5 rounded-full text-[11px] font-bold uppercase tracking-[0.1em] transition-all active:scale-95 flex items-center ${
                          btn.variant === 'primary' 
                            ? 'text-primary hover:brightness-110 shadow-xl' 
                            : 'bg-subtle border border-premium-border text-text hover:bg-premium-border'
                        }`;
                        
                        const btnStyle = btn.variant === 'primary' ? { 
                          backgroundColor: 'var(--section-accent)',
                          boxShadow: '0 20px 40px -10px var(--section-accent)'
                        } : {};

                        if (isExternal) return (
                          <a key={btn.id} href={btn.link} target="_blank" rel="noopener noreferrer" className={btnClass} style={btnStyle}>
                             {btn.variant === 'primary' && <PlayCircle className="w-4 h-4 mr-3" />}
                             {btn.label}
                          </a>
                        );
                        return (
                          <Link key={btn.id} to={btn.link} className={btnClass} style={btnStyle}>
                             {btn.variant === 'primary' && <PlayCircle className="w-4 h-4 mr-3" />}
                             {btn.label}
                          </Link>
                        );
                     })}

                     {liveSession?.active && (
                       <a 
                         href={liveSession.link}
                         target="_blank"
                         rel="noopener noreferrer"
                         onClick={(e) => {
                           e.preventDefault();
                           window.open(liveSession.link, '_blank', 'noopener,noreferrer');
                         }}
                         className="px-10 py-5 rounded-md bg-red-600 text-white text-[11px] font-black uppercase tracking-[0.3em] italic flex items-center hover:bg-red-700 transition-all shadow-2xl shadow-red-600/40 animate-pulse group"
                       >
                         <div className="w-2 h-2 bg-text-muted rounded-full mr-3 animate-ping" />
                         LIVE NOW
                       </a>
                     )}
                  </div>
                </motion.div>

                {(heroLayout === 'side-by-side' || heroLayout === 'split-reversed') && section.media && section.media.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="lg:w-1/2 w-full aspect-[4/3] lg:aspect-square relative"
                  >
                    <div className="absolute inset-0 bg-accent/20 blur-[100px] rounded-full animate-pulse"></div>
                    <div className="relative h-full w-full border border-premium-border rounded-[3rem] overflow-hidden shadow-2xl p-4 bg-subtle backdrop-blur-3xl">
                       {renderMedia(section.media, section.animationStyle)}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </section>
        );

      case 'features':
        return (
          <section key={section.id} style={sectionStyle} className={`section-padding bg-primary relative overflow-hidden ${fontClass}`}>
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent"></div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
               <div className="text-center mb-16 max-w-3xl mx-auto">
                  <span className="mono-label px-4 py-1.5 rounded-full border border-premium-border bg-subtle mb-6 inline-block" style={{ color: 'var(--section-accent)' }}>Methodology</span>
                  <h2 className="text-2xl md:text-4xl font-display font-medium text-text mb-6 uppercase tracking-tighter">{section.title}</h2>
                  <p className="text-text-muted text-base leading-relaxed font-sans">{section.description}</p>
               </div>
               
               {section.media && section.media.length > 0 && (
                 <div className="mb-16 aspect-video max-w-4xl mx-auto rounded-3xl overflow-hidden border border-premium-border/50">
                   {renderMedia(section.media, section.animationStyle)}
                 </div>
               )}
            </div>
          </section>
        );

      case 'testimonials':
        return (
          <section key={section.id} style={sectionStyle} className={`py-20 md:py-24 bg-primary text-text overflow-hidden relative ${fontClass}`}>
            <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
            <div className="max-w-7xl mx-auto px-4 relative z-10">
               <div className="text-center mb-16">
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] mb-4 block" style={{ color: 'var(--section-accent)' }}>Success Stories</span>
                  <h2 className="text-2xl md:text-4xl font-display font-black leading-tight max-w-4xl mx-auto italic text-text">{section.title}</h2>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {testimonials.map((t, i) => (
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="h-full"
                    >
                      <TestimonialCard testimonial={t} />
                    </motion.div>
                  ))}
               </div>
            </div>
          </section>
        );

      case 'cta':
        const ctaLayout = section.layout || 'centered';
        return (
          <section key={section.id} style={sectionStyle} className={`py-16 md:py-20 px-4 overflow-hidden relative ${fontClass}`}>
             <div className="absolute inset-0 blur-[120px] rounded-full pointer-events-none" style={{ backgroundColor: `var(--section-accent)` }} />
             <div className="max-w-7xl mx-auto relative z-10">
                <div className={`relative p-8 md:p-16 rounded-[3rem] overflow-hidden border border-premium-border bg-dark-card shadow-2xl flex flex-col ${
                  ctaLayout === 'side-by-side' ? 'lg:flex-row items-center gap-12 text-left' :
                  ctaLayout === 'split-reversed' ? 'lg:flex-row-reverse items-center gap-12 text-left' :
                  'text-center'
                }`}>
                   {ctaLayout === 'fullscreen-bg' && section.media && section.media.length > 0 && (
                     <div className="absolute inset-0 z-0">
                       <img src={transformMediaUrl(section.media[0].url, 'image')} className="w-full h-full object-cover opacity-30" alt="" referrerPolicy="no-referrer" />
                       <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
                     </div>
                   )}
                   
                   <motion.div
                     initial={{ opacity: 0, y: 20 }}
                     whileInView={{ opacity: 1, y: 0 }}
                     viewport={{ once: true }}
                     className={`relative z-10 ${ctaLayout === 'side-by-side' || ctaLayout === 'split-reversed' ? 'lg:w-1/2' : 'w-full'}`}
                   >
                     <span className="text-[10px] font-black uppercase tracking-[0.5em] mb-8 block italic" style={{ color: 'var(--section-accent)' }}>Take Action</span>
                     <h2 className="text-2xl md:text-4xl font-display font-black text-text mb-6 leading-[1] italic uppercase tracking-tighter">{section.title}</h2>
                     <p className={`text-text-muted font-body mb-8 text-base md:text-lg leading-relaxed ${ctaLayout === 'centered' || ctaLayout === 'fullscreen-bg' ? 'max-w-2xl mx-auto' : ''}`}>{section.description}</p>
                     <div className={`flex flex-wrap gap-6 ${ctaLayout === 'centered' || ctaLayout === 'fullscreen-bg' ? 'justify-center' : 'justify-start'}`}>
                         {section.buttons?.map(btn => {
                           const isExternal = btn.link.startsWith('http') || btn.link.includes('t.me') || btn.link.includes('wa.me');
                           const btnClass = `px-10 py-5 rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:scale-105 active:scale-95 transition-all shadow-2xl inline-flex items-center italic ${
                             btn.variant === 'primary' ? 'text-primary' : 'bg-subtle border border-premium-border text-text hover:bg-text hover:text-primary'
                           }`;

                           const btnStyle = btn.variant === 'primary' ? {
                             backgroundColor: 'var(--section-accent)',
                             boxShadow: `0 20px 40px -10px var(--section-accent)`
                           } : {};

                           if (isExternal) return (
                             <a key={btn.id} href={btn.link} target="_blank" rel="noopener noreferrer" className={btnClass} style={btnStyle}>
                               {btn.label} <ArrowRight className="ml-3 w-4 h-4" />
                             </a>
                           );
                           return (
                             <Link key={btn.id} to={btn.link} className={btnClass} style={btnStyle}>
                               {btn.label} <ArrowRight className="ml-3 w-4 h-4" />
                             </Link>
                           );
                         })}
                     </div>
                   </motion.div>

                   {(ctaLayout === 'side-by-side' || ctaLayout === 'split-reversed') && section.media && section.media.length > 0 && (
                     <div className="lg:w-1/2 w-full aspect-video rounded-3xl overflow-hidden shadow-2xl border border-premium-border/50 relative z-10">
                        {renderMedia(section.media, section.animationStyle)}
                     </div>
                   )}
                </div>
             </div>
          </section>
        );

      case 'custom':
        return (
          <section key={section.id} style={sectionStyle} className={`py-24 bg-primary border-t border-premium-border/20 ${fontClass}`}>
            <div className="max-w-4xl mx-auto px-4">
              <div className="mx-auto text-center">
                {section.title && <h2 className="text-4xl md:text-5xl font-display font-semibold text-text mb-8">{section.title}</h2>}
                {section.subtitle && <p className="font-bold uppercase tracking-widest mb-12" style={{ color: 'var(--section-accent)' }}>{section.subtitle}</p>}
                <p className="text-text-muted leading-relaxed text-base whitespace-pre-line mb-12 max-w-3xl mx-auto">
                  {section.description}
                </p>
                {section.media && section.media.length > 0 && (
                   <div className="mt-16 h-[400px] border border-premium-border/50 rounded-3xl overflow-hidden max-w-3xl mx-auto">
                      {renderMedia(section.media, section.animationStyle)}
                   </div>
                )}
                <div className="mt-12 flex flex-wrap justify-center gap-4">
                   {section.buttons?.map(btn => renderButton(btn))}
                </div>
              </div>
            </div>
          </section>
        );

      default:
        return (
          <section key={section.id} style={sectionStyle} className="section-padding relative overflow-hidden">
             <div className="max-w-7xl mx-auto px-4">
                <div className="text-center mb-16">
                   <h2 className="text-4xl md:text-6xl font-display font-medium text-text mb-6 uppercase tracking-tighter">{section.title}</h2>
                   <p className="text-text-muted text-lg leading-relaxed font-sans max-w-4xl mx-auto">{section.description}</p>
                   {section.media && section.media.length > 0 && (
                      <div className="mt-12 aspect-video max-w-3xl mx-auto rounded-3xl overflow-hidden border border-premium-border/50">
                         {renderMedia(section.media, section.animationStyle)}
                      </div>
                   )}
                </div>
             </div>
          </section>
        );
    }
  }

function MediaSlider({ media, style, transformUrl }: { media: LandingMedia[], style: string, transformUrl: (url: string, type: 'image' | 'video' | 'youtube') => string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (style === 'auto-scroll' || style === 'fade') {
      const timer = setInterval(() => setIndex(prev => (prev + 1) % media.length), 5000);
      return () => clearInterval(timer);
    }
  }, [media.length, style]);

  return (
    <div className="relative w-full h-full overflow-hidden group bg-transparent">
      <div className="absolute inset-0 bg-transparent flex items-center justify-center z-0">
        <div className="w-8 h-8 border border-accent/20 border-t-accent rounded-full animate-spin" />
      </div>

      {media.map((item, idx) => {
        const url = transformUrl(item.url, item.type as any);
        const isActive = idx === index;

        return (
          <div
            key={idx}
            className={`absolute inset-0 transition-opacity duration-[1000ms] ease-in-out ${
              isActive 
                ? 'opacity-100 z-10 pointer-events-auto' 
                : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {item.type === 'image' ? (
              <SafeImage 
                src={url} 
                className="w-full h-full object-cover" 
                alt="" 
              />
            ) : isActive ? (
              <iframe 
                src={url} 
                className="w-full h-full border-0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen 
              />
            ) : null}
          </div>
        );
      })}
      
      {style !== 'auto-scroll' && media.length > 1 && (
        <div className="absolute inset-0 flex items-center justify-between p-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            type="button"
            onClick={() => setIndex(i => (i - 1 + media.length) % media.length)} 
            className="p-2 bg-zinc-950/70 backdrop-blur-md rounded-full text-text hover:bg-accent hover:text-primary transition-all border border-zinc-900"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            type="button"
            onClick={() => setIndex(i => (i + 1) % media.length)} 
            className="p-2 bg-zinc-950/70 backdrop-blur-md rounded-full text-text hover:bg-accent hover:text-primary transition-all border border-zinc-900"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {media.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex space-x-1.5 bg-zinc-950/60 px-2.5 py-1.5 rounded-full backdrop-blur-md border border-zinc-900">
          {media.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setIndex(idx)}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                idx === index ? 'bg-accent w-3' : 'bg-text-muted/40 hover:bg-text-muted/70'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

