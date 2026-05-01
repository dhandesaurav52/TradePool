import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MessageCircle, Send, PlayCircle, Users, Trophy, ShieldCheck, Radio, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS, WHATSAPP_LINK, TELEGRAM_LINK } from '../constants';
import { Course, Testimonial, LandingPageSection, Advertisement, LandingMedia } from '../types';
import CourseCard from '../components/CourseCard';
import TestimonialCard from '../components/TestimonialCard';

export default function Home() {
  const [sections, setSections] = useState<LandingPageSection[]>([]);
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [liveSession, setLiveSession] = useState<{ active: boolean; link: string; title: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [l, a, c, t, live] = await Promise.all([
          storage.get<LandingPageSection>(STORAGE_KEYS.LANDING_SECTIONS),
          storage.get<Advertisement>(STORAGE_KEYS.ADS),
          storage.get<Course>(STORAGE_KEYS.COURSES),
          storage.get<Testimonial>(STORAGE_KEYS.TESTIMONIALS),
          storage.getSettings(STORAGE_KEYS.LIVE_SESSION)
        ]);
        
        setSections(l.sort((a, b) => a.order - b.order));
        setAds(a.filter(ad => ad.isVisible));
        setFeaturedCourses(c.slice(0, 3));
        setTestimonials(t.slice(0, 3));
        if (live) setLiveSession(live as any);
      } finally {
        setLoading(false);
      }
    };

    loadData();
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
            className="w-full h-full object-cover rounded-3xl" 
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1611974717482-982c7a6944b2?q=80&w=2670&auto=format&fit=crop';
              console.warn("Media failed to load, falling back to placeholder");
            }}
          />
          <div className="absolute inset-0 rounded-3xl bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
        </div>
      ) : (
        <iframe 
          src={url} 
          className="w-full h-full rounded-3xl border-0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowFullScreen 
        />
      );
    }

    return <MediaSlider media={media} style={style} transformUrl={transformMediaUrl} />;
  };

  const renderSection = (section: LandingPageSection) => {
    if (!section.isVisible) return null;

    const renderButton = (btn: { id: string; label: string; link: string; variant?: string }) => {
      const isExternal = btn.link.startsWith('http') || btn.link.includes('t.me') || btn.link.includes('wa.me');
      let link = btn.link;
      
      if ((link.includes('t.me') || link.includes('wa.me')) && !link.startsWith('http')) {
        link = `https://${link}`;
      }

      const btnClass = `px-8 py-4 rounded-md text-[10px] font-black uppercase tracking-[0.2em] transform transition-all active:scale-95 inline-block ${
        btn.variant === 'primary' ? 'bg-accent text-primary shadow-[0_0_20px_rgba(234,179,8,0.2)]' :
        btn.variant === 'secondary' ? 'bg-white text-primary' : 'bg-white/5 border border-white/20 text-white hover:bg-white hover:text-primary'
      }`;

      if (isExternal) {
        return (
          <a key={btn.id} href={link} target="_blank" rel="noopener noreferrer" className={btnClass}>
            {btn.label}
          </a>
        );
      }

      return (
        <Link key={btn.id} to={link} className={btnClass}>
          {btn.label}
        </Link>
      );
    };

    switch (section.type) {
      case 'hero':
        const heroLayout = section.layout || 'side-by-side';
        return (
          <section key={section.id} className="relative bg-primary min-h-screen flex items-center overflow-hidden">
            {/* Grid Background */}
            <div className="absolute inset-0 bg-premium-grid opacity-20"></div>
            
            {heroLayout === 'fullscreen-bg' && section.media && section.media.length > 0 && (
              <div className="absolute inset-0 z-0">
                {renderMedia(section.media, section.animationStyle)}
                <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"></div>
              </div>
            )}

            <div className="max-w-7xl mx-auto px-4 relative z-10 w-full py-32">
              <div className={`flex flex-col ${
                heroLayout === 'side-by-side' ? 'lg:flex-row items-center gap-20' :
                heroLayout === 'split-reversed' ? 'lg:flex-row-reverse items-center gap-20' :
                'items-center text-center'
              }`}>
                
                <motion.div 
                  initial={{ opacity: 0, y: 30 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                  className={`${(heroLayout === 'side-by-side' || heroLayout === 'split-reversed') ? 'lg:w-1/2 text-left' : 'max-w-4xl'}`}
                >
                  {/* Badge */}
                  <div className={`inline-flex items-center space-x-3 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-10 ${heroLayout === 'centered' || heroLayout === 'fullscreen-bg' ? 'mx-auto' : ''}`}>
                     <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                     <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] italic leading-none">Intelligence Hub • LIVE_NODE_ACTIVE</span>
                  </div>

                  {/* Headline */}
                  <h1 className="text-5xl md:text-8xl font-display font-black leading-[0.9] mb-10 text-white uppercase italic tracking-tighter">
                     {section.title.split(' ').map((word, i) => (
                       <span key={i} className={word.toUpperCase() === 'MARKETS' || word.toUpperCase() === 'FINANCIAL' || word.toUpperCase() === 'TRADING' ? 'text-accent' : ''}>
                         {word}{' '}
                       </span>
                     ))}
                  </h1>

                  {/* Description */}
                  <p className={`text-lg md:text-xl text-gray-400 mb-12 leading-relaxed font-body ${heroLayout === 'centered' || heroLayout === 'fullscreen-bg' ? 'mx-auto max-w-2xl' : 'max-w-xl'}`}>
                     {section.description}
                  </p>

                  {/* Buttons */}
                  <div className={`flex flex-wrap gap-6 mb-16 ${heroLayout === 'centered' || heroLayout === 'fullscreen-bg' ? 'justify-center' : 'justify-start'}`}>
                     {section.buttons?.map(btn => {
                        const isExternal = btn.link.startsWith('http') || btn.link.includes('t.me') || btn.link.includes('wa.me');
                        const btnClass = `px-12 py-5 rounded-md text-[11px] font-black uppercase tracking-[0.3em] transform transition-all active:scale-95 flex items-center shadow-2xl italic ${
                          btn.variant === 'primary' 
                            ? 'bg-accent text-primary hover:bg-white shadow-accent/20' 
                            : 'bg-white/5 border border-white/20 text-white hover:bg-white hover:text-primary'
                        }`;
                        
                        if (isExternal) return (
                          <a key={btn.id} href={btn.link} target="_blank" rel="noopener noreferrer" className={btnClass}>
                             {btn.variant === 'primary' && <PlayCircle className="w-4 h-4 mr-3" />}
                             {btn.label}
                          </a>
                        );
                        return (
                          <Link key={btn.id} to={btn.link} className={btnClass}>
                             {btn.variant === 'primary' && <PlayCircle className="w-4 h-4 mr-3" />}
                             {btn.label}
                          </Link>
                        );
                     })}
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
                    <div className="relative h-full w-full border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl p-4 bg-white/5 backdrop-blur-3xl">
                       {renderMedia(section.media, section.animationStyle)}
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Stats Block */}
              <div className="mt-20 pt-20 border-t border-white/5 grid grid-cols-2 md:grid-cols-4 gap-12 w-full">
                 {[
                   { val: '2021', label: 'OPERATIONAL_SINCE' },
                   { val: '1500+', label: 'INTELLIGENCE_NODES' },
                   { val: '0.86', label: 'PRECISION_METRIC' },
                   { val: 'FREE', label: 'ACCESS_PROTOCOL' }
                 ].map((stat, i) => (
                   <div key={i} className="text-center group">
                      <div className="text-4xl md:text-6xl font-display font-black text-white mb-2 tabular-nums group-hover:text-accent transition-colors italic tracking-tighter">{stat.val}</div>
                      <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] italic">{stat.label}</div>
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
          <section key={section.id} className="py-32 bg-primary relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent"></div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
               <div className="text-center mb-24 max-w-3xl mx-auto">
                  <span className="inline-block px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-accent text-[10px] font-black uppercase tracking-widest mb-6">Expert Methodology</span>
                  <h2 className="text-5xl md:text-8xl font-display font-black text-white mb-8">{section.title}</h2>
                  <p className="text-gray-400 text-lg leading-relaxed font-body">{section.description}</p>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
                      className="group p-12 premium-card hover:border-accent/40 transition-all duration-500 hover:bg-black"
                    >
                      <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-10 group-hover:bg-accent transition-all duration-500">
                        <item.icon className="w-8 h-8 text-accent group-hover:text-primary transition-colors" />
                      </div>
                      <h4 className="font-display font-black text-3xl text-white mb-6 uppercase italic tracking-tighter">{item.title}</h4>
                      <p className="text-gray-400 leading-relaxed font-body text-sm">{item.desc}</p>
                    </motion.div>
                  ))}
               </div>
            </div>
          </section>
        );

      case 'courses':
        return (
          <section key={section.id} className="py-32 bg-primary relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
               <div className="flex flex-col md:flex-row justify-between items-center md:items-end mb-20 text-center md:text-left gap-8">
                  <div>
                     <span className="text-[10px] font-black text-accent uppercase tracking-[0.4em] mb-4 block">Programs</span>
                     <h2 className="text-5xl md:text-7xl font-display font-black text-white leading-none">{section.title}</h2>
                  </div>
                  <Link to="/courses" className="px-10 py-4 border border-white/20 text-white text-[11px] font-black uppercase tracking-[0.2em] hover:bg-white hover:text-primary transition-all">
                     View All Tracks
                  </Link>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {featuredCourses.map(c => <CourseCard key={c.id} course={c} />)}
               </div>
            </div>
          </section>
        );

      case 'testimonials':
        return (
          <section key={section.id} className="py-32 bg-primary text-white overflow-hidden relative">
            <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
            <div className="max-w-7xl mx-auto px-4 relative z-10">
               <div className="text-center mb-24">
                  <span className="text-[10px] font-black text-accent uppercase tracking-[0.4em] mb-4 block">Student Stories</span>
                  <h2 className="text-5xl md:text-8xl font-display font-black leading-tight max-w-4xl mx-auto italic">{section.title}</h2>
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
          <section key={section.id} className="py-24 px-4 overflow-hidden relative">
             <div className="absolute inset-0 bg-accent/5 blur-[120px] rounded-full pointer-events-none"></div>
             <div className="max-w-7xl mx-auto relative z-10">
                <div className={`relative p-12 md:p-24 rounded-[4rem] overflow-hidden border border-white/10 bg-black shadow-2xl flex flex-col ${
                  ctaLayout === 'side-by-side' ? 'lg:flex-row items-center gap-16 text-left' :
                  ctaLayout === 'split-reversed' ? 'lg:flex-row-reverse items-center gap-16 text-left' :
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
                     <span className="text-[10px] font-black text-accent uppercase tracking-[0.5em] mb-8 block italic">Operational Pulse Check</span>
                     <h2 className="text-4xl md:text-7xl font-display font-black text-white mb-8 leading-[0.9] italic uppercase tracking-tighter">{section.title}</h2>
                     <p className={`text-gray-400 font-body mb-12 text-lg md:text-xl leading-relaxed ${ctaLayout === 'centered' || ctaLayout === 'fullscreen-bg' ? 'max-w-2xl mx-auto' : ''}`}>{section.description}</p>
                     <div className={`flex flex-wrap gap-6 ${ctaLayout === 'centered' || ctaLayout === 'fullscreen-bg' ? 'justify-center' : 'justify-start'}`}>
                         {section.buttons?.map(btn => {
                           const isExternal = btn.link.startsWith('http') || btn.link.includes('t.me') || btn.link.includes('wa.me');
                           const btnClass = `px-10 py-5 rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:scale-105 active:scale-95 transition-all shadow-2xl inline-flex items-center italic ${
                             btn.variant === 'primary' ? 'bg-accent text-primary shadow-accent/20 hover:bg-white' : 'bg-white/5 border border-white/20 text-white hover:bg-white hover:text-primary'
                           }`;

                           if (isExternal) return (
                             <a key={btn.id} href={btn.link} target="_blank" rel="noopener noreferrer" className={btnClass}>
                               {btn.label} <ArrowRight className="ml-3 w-4 h-4" />
                             </a>
                           );
                           return (
                             <Link key={btn.id} to={btn.link} className={btnClass}>
                               {btn.label} <ArrowRight className="ml-3 w-4 h-4" />
                             </Link>
                           );
                         })}
                     </div>
                   </motion.div>

                   {(ctaLayout === 'side-by-side' || ctaLayout === 'split-reversed') && section.media && section.media.length > 0 && (
                     <div className="lg:w-1/2 w-full aspect-video rounded-3xl overflow-hidden shadow-2xl border border-white/10 relative z-10">
                        {renderMedia(section.media, section.animationStyle)}
                     </div>
                   )}
                </div>
             </div>
          </section>
        );

      case 'custom':
        return (
          <section key={section.id} className="py-24 bg-white">
            <div className="max-w-4xl mx-auto px-4">
              <div className="prose prose-xl prose-primary mx-auto">
                {section.title && <h2 className="text-4xl font-display font-black text-primary mb-8 text-center">{section.title}</h2>}
                {section.subtitle && <p className="text-accent font-bold uppercase tracking-widest text-center mb-12">{section.subtitle}</p>}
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
              <a href={liveSession.link} target="_blank" rel="noopener noreferrer" className="bg-primary text-white px-6 py-2 rounded-full text-xs font-bold">Join Now</a>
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

  const currentMedia = media[index];
  const currentUrl = transformUrl(currentMedia.url, currentMedia.type);

  return (
    <div className="relative w-full h-full rounded-3xl overflow-hidden group">
      <AnimatePresence mode="wait">
        <motion.div
           key={index}
           initial={{ opacity: 0, x: style === 'slider' ? 50 : 0 }}
           animate={{ opacity: 1, x: 0 }}
           exit={{ opacity: 0, x: style === 'slider' ? -50 : 0 }}
           transition={{ duration: 0.5 }}
           className="w-full h-full"
        >
          {currentMedia.type === 'image' ? (
             <img src={currentUrl} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
          ) : (
             <iframe src={currentUrl} className="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          )}
        </motion.div>
      </AnimatePresence>
      
      {style !== 'auto-scroll' && (
        <div className="absolute inset-0 flex items-center justify-between p-4 opacity-0 group-hover:opacity-100 transition-opacity">
           <button onClick={() => setIndex(i => (i - 1 + media.length) % media.length)} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40"><ChevronLeft /></button>
           <button onClick={() => setIndex(i => (i + 1) % media.length)} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40"><ChevronRight /></button>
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
       className="block w-full bg-black border-y border-white/5 overflow-hidden relative group h-24 sm:h-32"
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
