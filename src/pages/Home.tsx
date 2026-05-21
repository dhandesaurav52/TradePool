import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MessageCircle, Send, PlayCircle, Users, Trophy, ShieldCheck, Radio, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS, WHATSAPP_LINK, TELEGRAM_LINK } from '../constants';
import { Testimonial, LandingPageSection, Advertisement, LandingMedia } from '../types';
import TestimonialCard from '../components/TestimonialCard';

export default function Home() {
  const [sections, setSections] = useState<LandingPageSection[]>([]);
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [liveSession, setLiveSession] = useState<{ active: boolean; link: string; title: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async (forceRefresh = false) => {
      setLoading(true);
      try {
        const [l, a, t, live] = await Promise.all([
          storage.get<LandingPageSection>(STORAGE_KEYS.LANDING_SECTIONS, forceRefresh),
          storage.get<Advertisement>(STORAGE_KEYS.ADS, forceRefresh),
          storage.get<Testimonial>(STORAGE_KEYS.TESTIMONIALS, forceRefresh),
          storage.getSettings(STORAGE_KEYS.LIVE_SESSION, forceRefresh)
        ]);
        
        setSections(l.sort((a, b) => a.order - b.order));
        setAds(a.filter(ad => ad.isVisible));
        setTestimonials(t.slice(0, 3));
        if (live) setLiveSession(live as any);
      } finally {
        setLoading(false);
      }
    };

    loadData();

    const handleDbSeeded = () => {
      loadData(true);
    };

    window.addEventListener('db-seeded', handleDbSeeded);
    return () => {
      window.removeEventListener('db-seeded', handleDbSeeded);
    };
  }, []);

  const transformMediaUrl = (url: string, type: 'image' | 'video' | 'youtube') => {
    if (!url) return url;
    const trimmed = url.trim();

    // If it's already a base64 string, return as is
    if (trimmed.startsWith('data:image')) return trimmed;

    // Handle Google Drive
    if (trimmed.includes('drive.google.com') || trimmed.includes('docs.google.com')) {
      const fileId = trimmed.match(/\/d\/([^/?\s]+)/)?.[1] || trimmed.match(/id=([^&?]+)/)?.[1];
      if (fileId) {
        if (type === 'image') {
          // Direct download/view link is more reliable
          return `https://drive.google.com/uc?id=${fileId}`;
        } else {
          return `https://drive.google.com/file/d/${fileId}/preview`;
        }
      }
    }

    // Handle YouTube
    if (trimmed.includes('youtube.com') || trimmed.includes('youtu.be')) {
      const videoId = trimmed.match(/(?:v=|be\/|embed\/)([^&?/\s]+)/)?.[1];
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
    }

    return trimmed;
  };

  const renderMedia = (media: LandingMedia[], style: string = 'fade') => {
    if (!media || media.length === 0) return null;
    if (media.length === 1) {
      const m = media[0];
      const url = transformMediaUrl(m.url, m.type);
      if (!url) return <div className="w-full h-full bg-primary/10 rounded-3xl animate-pulse"></div>;

      return m.type === 'image' ? (
        <div className="w-full h-full relative group">
          <img 
            src={url} 
            alt="" 
            className="w-full h-full object-cover" 
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1611974717482-982c7a6944b2?q=80&w=2670&auto=format&fit=crop';
              console.warn("Media failed to load, falling back to placeholder");
            }}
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
  };

  const renderSection = (section: LandingPageSection) => {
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
            {/* Grid Background */}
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
                     <span className="mono-label" style={{ color: 'var(--section-accent)' }}>Trading Hub • Live Access</span>
                  </div>

                  <h1 className="text-3xl md:text-5xl lg:text-6xl font-display font-medium text-text tracking-tighter leading-[1.1] md:leading-[1] mb-6 md:mb-8 uppercase break-words">
                     {section.title.split(' ').map((word, i) => {
                       const upper = word.toUpperCase().replace(/[.,!]/g, '');
                       const isPool = upper === 'POOL';
                       return (
                        <span key={i} className={isPool ? 'text-pool-green font-semibold' : upper === 'MARKETS' || upper === 'TRADING' ? '' : ''} style={(!isPool && (upper === 'MARKETS' || upper === 'TRADING')) ? { color: 'var(--section-accent)' } : {}}>
                          {word}{' '}
                        </span>
                       );
                     })}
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

                     {/* Live Now Link */}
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

              {/* Stats Block */}
              <div className="mt-12 md:mt-20 pt-8 md:pt-12 border-t border-premium-border/50 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-12 w-full">
                 {[
                   { val: '2021', label: 'Inception' },
                   { val: '1,500+', label: 'Active Students' },
                   { val: '86%', label: 'Profit Projection' },
                   { val: 'Verified', label: 'Institutional Access' }
                 ].map((stat, i) => (
                   <div key={i} className="flex flex-col">
                      <div className="text-3xl md:text-5xl font-display font-medium text-text mb-1 md:mb-2 tracking-tighter">{stat.val}</div>
                      <div className="mono-label !text-[8px] md:text-[10px]">{stat.label}</div>
                   </div>
                 ))}
              </div>
            </div>
          </section>
        );

      case 'stats':
        return null; // Stats are integrated into the hero now

      case 'features':
        return (
          <section key={section.id} style={sectionStyle} className={`section-padding bg-primary relative overflow-hidden ${fontClass}`}>
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent"></div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
               <div className="text-center mb-16 max-w-3xl mx-auto">
                  <span className="mono-label px-4 py-1.5 rounded-full border border-premium-border bg-subtle mb-6 inline-block" style={{ color: 'var(--section-accent)' }}>Expert Methodology</span>
                  <h2 className="text-2xl md:text-4xl font-display font-medium text-text mb-6 uppercase tracking-tighter">{section.title}</h2>
                  <p className="text-text-muted text-base leading-relaxed font-sans">{section.description}</p>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { icon: ShieldCheck, title: "Risk Mitigation", desc: "Institutional grade risk management frameworks that preserve your capital." },
                    { icon: Trophy, title: "Edge Discovery", desc: "Uncover unique market inefficiencies and build a mathematical edge." },
                    { icon: Radio, title: "Real-time Flow", desc: "Navigate live sessions with expert mentors as events unfold." }
                  ].map((item, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="group p-10 premium-card"
                    >
                      <div className="w-12 h-12 bg-subtle rounded-2xl flex items-center justify-center mb-8 group-hover:bg-accent transition-all duration-500 border border-premium-border/50 text-[var(--section-accent)] group-hover:text-primary">
                        <item.icon className="w-8 h-8 transition-colors" />
                      </div>
                      <h4 className="font-display font-medium text-2xl text-text mb-4 uppercase tracking-tight">{item.title}</h4>
                      <p className="text-text-muted leading-relaxed text-sm font-sans">{item.desc}</p>
                    </motion.div>
                  ))}
               </div>
            </div>
          </section>
        );

      case 'testimonials':
        return (
          <section key={section.id} style={sectionStyle} className={`py-20 md:py-24 bg-primary text-text overflow-hidden relative ${fontClass}`}>
            <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
            <div className="max-w-7xl mx-auto px-4 relative z-10">
               <div className="text-center mb-16">
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] mb-4 block" style={{ color: 'var(--section-accent)' }}>Student Stories</span>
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
                     <span className="text-[10px] font-black uppercase tracking-[0.5em] mb-8 block italic" style={{ color: 'var(--section-accent)' }}>Operational Pulse Check</span>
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
          <section key={section.id} style={sectionStyle} className={`py-24 bg-white ${fontClass}`}>
            <div className="max-w-4xl mx-auto px-4">
              <div className="prose prose-xl prose-primary mx-auto">
                {section.title && <h2 className="text-4xl font-display font-black text-primary mb-8 text-center">{section.title}</h2>}
                {section.subtitle && <p className="font-bold uppercase tracking-widest text-center mb-12" style={{ color: 'var(--section-accent)' }}>{section.subtitle}</p>}
                <div className="text-gray-600 leading-relaxed space-y-6">
                  {section.description}
                </div>
                {section.media && section.media.length > 0 && (
                   <div className="mt-16 h-[400px]">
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
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary">
        <div className="h-20 bg-white/5 animate-pulse mb-24"></div>
        <div className="max-w-7xl mx-auto px-4 space-y-16">
          <div className="h-[600px] bg-white/5 rounded-[3rem] animate-pulse"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="h-80 bg-white/5 rounded-3xl animate-pulse"></div>
            <div className="h-80 bg-white/5 rounded-3xl animate-pulse"></div>
            <div className="h-80 bg-white/5 rounded-3xl animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden">
      {/* Live Alert */}
      <AnimatePresence>
        {liveSession?.active && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-accent text-primary overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-8 h-8 bg-red-600 rounded-full animate-pulse">
                  <Radio className="w-4 h-4 text-white" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest block leading-none">Happening Now</span>
                  <span className="font-bold text-sm">{liveSession.title}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <a href={liveSession.link} target="_blank" rel="noopener noreferrer" className="bg-text text-primary px-6 py-2 rounded-full text-xs font-bold hover:bg-accent hover:text-primary transition-all">Join Now</a>
                <a 
                  href={liveSession.link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  onClick={(e) => {
                    e.preventDefault();
                    window.open(liveSession.link, '_blank', 'noopener,noreferrer');
                  }}
                  className="bg-red-600 text-white px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse flex items-center gap-2 border border-white/20 hover:bg-red-700 transition-all"
                >
                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                  LIVE NOW
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ads Top */}
      {ads.filter(a => a.placement === 'top').map(ad => (
        <AdBanner key={ad.id} ad={ad} />
      ))}

      {/* Render Dynamic Sections */}
      {sections.map((section, idx) => (
        <div key={section.id}>
           {renderSection(section)}
           {/* Possible Between Ads */}
           {ads.filter(a => a.placement === 'between-sections' && a.order === idx).map(ad => (
             <AdBanner key={ad.id} ad={ad} />
           ))}
        </div>
      ))}

      {/* Ads Bottom */}
      {ads.filter(a => a.placement === 'bottom').map(ad => (
        <AdBanner key={ad.id} ad={ad} />
      ))}
    </div>
  );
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
      {/* Background container or placeholder so it's never raw black if loading */}
      <div className="absolute inset-0 bg-transparent flex items-center justify-center z-0">
        <div className="w-8 h-8 border border-accent/20 border-t-accent rounded-full animate-spin" />
      </div>

      {media.map((item, idx) => {
        const url = transformUrl(item.url, item.type);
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
              <img 
                src={url} 
                className="w-full h-full object-cover" 
                alt="" 
                referrerPolicy="no-referrer"
                loading="eager"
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
                idx === index ? 'bg-accent w-3.5' : 'bg-zinc-650 hover:bg-zinc-400'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function AdBanner({ ad }: { ad: Advertisement, key?: string | number }) {
   return (
     <a 
       href={ad.redirectLink} 
       target="_blank" 
       rel="noopener noreferrer"
       className="block w-full bg-dark-card border-y border-premium-border/50 overflow-hidden relative group h-24 sm:h-32"
     >
        {ad.type === 'banner' ? (
          <img src={ad.url} className="w-full h-full object-cover group-hover:scale-105 transition-transform opacity-50 group-hover:opacity-100" referrerPolicy="no-referrer" alt="Advertisement" />
        ) : (
          <video src={ad.url} autoPlay loop muted className="w-full h-full object-cover" />
        )}
        <div className="absolute top-4 right-4 px-3 py-1 bg-accent text-primary text-[8px] font-black uppercase tracking-[0.2em] rounded sm:opacity-0 group-hover:opacity-100 transition-all">Sponsored</div>
     </a>
   );
}
