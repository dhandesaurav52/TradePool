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

  useEffect(() => {
    const loadData = async () => {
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
    };

    loadData();
  }, []);

  const transformMediaUrl = (url: string, type: 'image' | 'video') => {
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
      
      // Fix missing protocol for telegram/whatsapp if needed
      if ((link.includes('t.me') || link.includes('wa.me')) && !link.startsWith('http')) {
        link = `https://${link}`;
      }

      if (isExternal) {
        return (
          <a
            key={btn.id}
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className={`px-8 py-4 rounded-full font-bold transition-transform hover:scale-105 inline-block ${
              btn.variant === 'primary' ? 'bg-accent text-primary' :
              btn.variant === 'secondary' ? 'bg-whatsapp text-white' : 'border-2 border-white/20 text-white'
            }`}
          >
            {btn.label}
          </a>
        );
      }

      return (
        <Link
          key={btn.id}
          to={link}
          className={`px-8 py-4 rounded-full font-bold transition-transform hover:scale-105 inline-block ${
            btn.variant === 'primary' ? 'bg-accent text-primary' :
            btn.variant === 'secondary' ? 'bg-whatsapp text-white' : 'border-2 border-white/20 text-white'
          }`}
        >
          {btn.label}
        </Link>
      );
    };

    switch (section.type) {
      case 'hero':
        const layout = section.layout || 'side-by-side';
        if (layout === 'centered') {
          return (
            <section key={section.id} className="relative bg-primary text-white pt-24 pb-24 lg:pt-32 lg:pb-32 overflow-hidden text-center">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
              <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-12">
                  <h1 className="text-4xl md:text-6xl font-display font-extrabold leading-tight mb-6">
                    {section.title}
                  </h1>
                  <p className="text-lg text-gray-300 mb-10 leading-relaxed mx-auto">{section.description}</p>
                  <div className="flex flex-wrap justify-center gap-4">
                    {section.buttons?.map(btn => renderButton(btn))}
                  </div>
                </motion.div>
                {section.media && section.media.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }} 
                    animate={{ opacity: 1, scale: 1 }} 
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="max-w-5xl mx-auto h-[300px] md:h-[500px] shadow-2xl rounded-3xl overflow-hidden"
                  >
                    {renderMedia(section.media, section.animationStyle)}
                  </motion.div>
                )}
              </div>
            </section>
          );
        }

        if (layout === 'fullscreen-bg') {
          const mainMedia = section.media?.[0];
          const bgUrl = mainMedia ? transformMediaUrl(mainMedia.url, mainMedia.type) : '';
          
          return (
            <section key={section.id} className="relative min-h-[80vh] flex items-center bg-primary text-white overflow-hidden">
              {mainMedia?.type === 'image' && bgUrl ? (
                <div className="absolute inset-0 z-0">
                  <img src={bgUrl} className="w-full h-full object-cover opacity-40" alt="" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/60 to-transparent"></div>
                </div>
              ) : (
                <div className="absolute inset-0 z-0 opacity-20">
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                </div>
              )}
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-24">
                <div className="max-w-3xl">
                  <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
                    <span className="inline-block px-4 py-1.5 rounded-full bg-accent text-primary text-xs font-black uppercase tracking-widest mb-6">Exclusive Program</span>
                    <h1 className="text-5xl md:text-8xl font-display font-black leading-[0.9] mb-8">
                      {section.title}
                    </h1>
                    <p className="text-xl text-white/80 mb-12 leading-relaxed border-l-4 border-accent pl-8">
                      {section.description}
                    </p>
                    <div className="flex flex-wrap gap-6">
                      {section.buttons?.map(btn => renderButton(btn))}
                    </div>
                  </motion.div>
                </div>
              </div>
            </section>
          );
        }

        return (
          <section key={section.id} className="relative bg-primary text-white pt-24 pb-32 lg:pt-32 lg:pb-48 overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className={`grid grid-cols-1 lg:grid-cols-2 gap-16 items-center ${layout === 'split-reversed' ? 'lg:flex-row-reverse' : ''}`}>
                <motion.div 
                  initial={{ opacity: 0, x: layout === 'split-reversed' ? 30 : -30 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  transition={{ duration: 0.6 }}
                  className={layout === 'split-reversed' ? 'lg:order-2' : ''}
                >
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-extrabold leading-tight mb-6">
                    {section.title}
                  </h1>
                  <p className="text-lg text-gray-300 mb-10 leading-relaxed max-w-2xl">{section.description}</p>
                  <div className="flex flex-wrap gap-4">
                    {section.buttons?.map(btn => renderButton(btn))}
                  </div>
                </motion.div>
                <div className={`hidden lg:block h-[500px] ${layout === 'split-reversed' ? 'lg:order-1' : ''}`}>
                  {renderMedia(section.media || [], section.animationStyle)}
                </div>
              </div>
            </div>
          </section>
        );

      case 'stats':
        return (
          <section key={section.id} className="py-24 bg-primary relative overflow-hidden border-y border-white/5">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
            <div className="max-w-7xl mx-auto px-4 relative z-10">
               <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
                  {(section.description || "2000+ Students | 10+ Expert Mentors | 45% Win-Rate (1:2 RR)").split(/[|;]/).map((stat, i) => {
                    const parts = stat.trim().split(/\s+/);
                    const val = parts[0];
                    const label = parts.slice(1).join(' ');
                    return (
                      <motion.div 
                        key={i} 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="text-center"
                      >
                        <div className="text-4xl md:text-7xl font-display font-black text-accent mb-2 tabular-nums">{val}</div>
                        <div className="text-[10px] md:text-xs font-black text-white/40 uppercase tracking-[0.3em]">{label || ''}</div>
                      </motion.div>
                    );
                  })}
               </div>
            </div>
          </section>
        );

      case 'features':
        return (
          <section key={section.id} className="py-32 bg-white relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
               <div className="text-center mb-24 max-w-3xl mx-auto">
                  <span className="inline-block px-4 py-1.5 rounded-full bg-accent text-primary text-[10px] font-black uppercase tracking-widest mb-6">Why Tradepool?</span>
                  <h2 className="text-4xl md:text-6xl font-display font-black text-primary mb-6">{section.title}</h2>
                  <p className="text-gray-500 text-lg leading-relaxed">{section.description}</p>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {section.media && section.media.length > 0 ? (
                    section.media.map((m, i) => (
                      <motion.div 
                        key={m.id} 
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="group p-10 rounded-[2.5rem] bg-gray-50 border border-gray-100 hover:border-accent hover:shadow-2xl hover:shadow-accent/10 transition-all duration-500"
                      >
                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 border border-gray-50">
                           {m.type === 'image' ? (
                             <img src={transformMediaUrl(m.url, 'image')} alt="" className="w-8 h-8 object-contain" referrerPolicy="no-referrer" />
                           ) : (
                             <PlayCircle className="w-8 h-8 text-accent" />
                           )}
                        </div>
                        <h4 className="font-display font-black text-2xl text-primary mb-4">Feature {i + 1}</h4>
                        <p className="text-gray-500 leading-relaxed text-sm">Experience the power of institutional grade trading strategies with our expert mentors.</p>
                      </motion.div>
                    ))
                  ) : (
                    [
                      { icon: PlayCircle, title: "Live Sessions", desc: "Interact with mentors real-time and clarify your doubts instantly." },
                      { icon: Users, title: "2000+ Community", desc: "Join our fast-growing community of enthusiast traders worldwide." },
                      { icon: Trophy, title: "Elite Strategies", desc: "Master the secrets of institutional-grade trading and wealth creation." }
                    ].map((item, i) => (
                      <motion.div 
                        key={i} 
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="group p-10 rounded-[2.5rem] bg-gray-50 border border-gray-100 hover:border-accent hover:shadow-2xl hover:shadow-accent/10 transition-all duration-500"
                      >
                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 border border-gray-50">
                          <item.icon className="w-8 h-8 text-accent" />
                        </div>
                        <h4 className="font-display font-black text-2xl text-primary mb-4 uppercase tracking-tight">{item.title}</h4>
                        <p className="text-gray-500 leading-relaxed text-sm font-medium">{item.desc}</p>
                      </motion.div>
                    ))
                  )}
               </div>
            </div>
          </section>
        );

      case 'courses':
        return (
          <section key={section.id} className="py-24 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
               <div className="flex flex-col md:flex-row justify-between items-center md:items-end mb-16 text-center md:text-left gap-8">
                  <div>
                     <h2 className="text-4xl md:text-5xl font-display font-black text-primary mb-4">{section.title}</h2>
                     <p className="text-gray-500 font-medium">{section.subtitle}</p>
                  </div>
                  <Link to="/courses" className="px-8 py-3 rounded-full bg-primary text-white font-bold hover:bg-accent hover:text-primary transition-all flex items-center shadow-xl">
                     EXPLORE ALL <ArrowRight className="ml-2 w-4 h-4" />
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
            <div className="absolute top-0 right-0 w-1/3 h-full bg-accent/5 blur-[120px] rounded-full"></div>
            <div className="max-w-7xl mx-auto px-4 relative z-10">
               <div className="text-center mb-20">
                  <span className="inline-block px-4 py-1.5 rounded-full bg-accent text-primary text-[10px] font-black uppercase tracking-widest mb-6 italic">Student Success</span>
                  <h2 className="text-4xl md:text-7xl font-display font-black leading-tight max-w-4xl mx-auto">{section.title}</h2>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {testimonials.map((t, i) => (
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <TestimonialCard testimonial={t} />
                    </motion.div>
                  ))}
               </div>
            </div>
          </section>
        );

      case 'cta':
        const ctaBg = section.media && section.media.length > 0 ? transformMediaUrl(section.media[0].url, 'image') : null;
        return (
          <section key={section.id} className="py-24 px-4 overflow-hidden">
             <div className="max-w-7xl mx-auto">
                <div className="relative p-12 md:p-24 rounded-[4rem] text-center overflow-hidden bg-primary shadow-2xl">
                   {ctaBg && <img src={ctaBg} className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" alt="" referrerPolicy="no-referrer" />}
                   <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-accent/10"></div>
                   
                   <div className="relative z-10">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                      >
                        <h2 className="text-4xl md:text-7xl font-display font-black text-white mb-8 leading-none">{section.title}</h2>
                        <p className="text-white/60 font-medium mb-12 max-w-2xl mx-auto text-lg">{section.description}</p>
                        <div className="flex flex-wrap justify-center gap-6">
                            {section.buttons?.map(btn => {
                              const isExternal = btn.link.startsWith('http') || btn.link.includes('t.me') || btn.link.includes('wa.me');
                              let link = btn.link;
                              if ((link.includes('t.me') || link.includes('wa.me')) && !link.startsWith('http')) {
                                link = `https://${link}`;
                              }

                              const btnClass = `px-10 py-5 rounded-2xl font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl inline-block ${
                                btn.variant === 'primary' ? 'bg-accent text-primary shadow-accent/20' : 'bg-white text-primary hover:bg-gray-100'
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
                            })}
                        </div>
                      </motion.div>
                   </div>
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

function MediaSlider({ media, style, transformUrl }: { media: LandingMedia[], style: string, transformUrl: (url: string, type: 'image' | 'video') => string }) {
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
       className="block w-full bg-gray-100 overflow-hidden relative group h-24 sm:h-32"
     >
        {ad.type === 'banner' ? (
          <img src={ad.url} className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" alt="Advertisement" />
        ) : (
          <video src={ad.url} autoPlay loop muted className="w-full h-full object-cover" />
        )}
        <div className="absolute top-2 right-2 px-2 py-0.5 bg-black/50 text-white text-[8px] font-black uppercase tracking-widest rounded sm:opacity-0 group-hover:opacity-100 transition-opacity">Ad</div>
     </a>
   );
}
