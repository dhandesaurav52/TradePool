import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Target, Lightbulb, Users2, ShieldAlert, PlayCircle, ArrowRight } from 'lucide-react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS } from '../constants';
import { LandingPageSection, LandingPageButton, LandingMedia, AnimationStyle } from '../types';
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

  const transformMediaUrl = (url: string, type: 'image' | 'video' | 'youtube') => {
    if (type === 'image' && url.includes('googleusercontent.com/d/')) {
       return url;
    }
    return url;
  };

  const renderMedia = (media: LandingMedia[], style: AnimationStyle = 'fade') => {
    if (!media || media.length === 0) return null;
    const item = media[0];
    const url = transformMediaUrl(item.url, item.type);

    if (item.type === 'video' || item.type === 'youtube') {
      const embedUrl = item.type === 'youtube' 
        ? `https://www.youtube.com/embed/${item.url.split('v=')[1] || item.url.split('/').pop()}`
        : url;
      return (
        <iframe
          src={embedUrl}
          className="w-full h-full rounded-2xl"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }

    return (
      <img
        src={url}
        alt=""
        className="w-full h-full object-cover rounded-2xl"
        referrerPolicy="no-referrer"
      />
    );
  };

  const renderButton = (btn: LandingPageButton) => {
    const isExternal = btn.link.startsWith('http') || btn.link.includes('t.me') || btn.link.includes('wa.me');
    let link = btn.link;
    if ((link.includes('t.me') || link.includes('wa.me')) && !link.startsWith('http')) {
      link = `https://${link}`;
    }

    const baseClass = `px-8 py-3 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 flex items-center justify-center`;
    const variants = {
      primary: `${baseClass} bg-accent text-primary shadow-lg shadow-accent/20`,
      secondary: `${baseClass} bg-primary text-white shadow-lg shadow-primary/20`,
      outline: `${baseClass} border-2 border-primary text-primary hover:bg-primary/5`
    };

    const className = variants[btn.variant as keyof typeof variants] || variants.primary;

    if (isExternal) {
      return (
        <a key={btn.id} href={link} target="_blank" rel="noopener noreferrer" className={className}>
          {btn.label}
        </a>
      );
    }

    return (
      <Link key={btn.id} to={link} className={className}>
        {btn.label}
      </Link>
    );
  };

  const renderSection = (section: LandingPageSection) => {
    if (!section.isVisible) return null;

    switch (section.type) {
      case 'hero':
        return (
          <section key={section.id} className="bg-primary text-white py-24 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl md:text-5xl font-display font-black text-white mb-6"
              >
                {section.title}
              </motion.h1>
              <p className="text-gray-300 max-w-2xl mx-auto text-lg leading-relaxed mb-8">
                {section.description}
              </p>
              <div className="flex justify-center gap-4">
                {section.buttons?.map(btn => renderButton(btn))}
              </div>
            </div>
          </section>
        );

      case 'features':
        return (
          <section key={section.id} className="py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                  <div className="space-y-8">
                     <div className="mb-4">
                        <h2 className="text-3xl font-display font-black text-primary mb-4">{section.title}</h2>
                        {section.subtitle && <p className="text-accent font-bold uppercase tracking-widest text-xs mb-6">{section.subtitle}</p>}
                        <p className="text-gray-600 leading-relaxed text-lg">{section.description}</p>
                     </div>
                     
                     <div className="grid grid-cols-1 gap-6">
                        {/* If we have buttons, treat them as points? or just buttons. 
                            Let's use a standard list if no buttons */}
                        {!section.buttons || section.buttons.length === 0 ? (
                          <>
                            <div className="flex items-start p-6 bg-gray-50 rounded-2xl border border-gray-100">
                                <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mr-6 flex-shrink-0">
                                  <Target className="w-6 h-6 text-accent" />
                                </div>
                                <div>
                                  <h3 className="font-bold text-primary mb-1">Our Mission</h3>
                                  <p className="text-gray-600 text-sm">Actionable knowledge without the hype.</p>
                                </div>
                            </div>
                            <div className="flex items-start p-6 bg-gray-50 rounded-2xl border border-gray-100">
                                <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mr-6 flex-shrink-0">
                                  <Lightbulb className="w-6 h-6 text-accent" />
                                </div>
                                <div>
                                  <h3 className="font-bold text-primary mb-1">Our Philosophy</h3>
                                  <p className="text-gray-600 text-sm">20% strategy and 80% psychology focus.</p>
                                </div>
                            </div>
                          </>
                        ) : (
                          section.buttons.map(btn => (
                            <div key={btn.id} className="flex items-center justify-between p-6 bg-gray-50 rounded-2xl border border-gray-100 transition-all hover:border-accent">
                               <span className="font-bold text-primary">{btn.label}</span>
                               <Link to={btn.link} className="text-accent"><ArrowRight className="w-5 h-5" /></Link>
                            </div>
                          ))
                        )}
                     </div>
                  </div>

                  <div className="relative">
                    <div className="aspect-square rounded-3xl overflow-hidden relative shadow-2xl">
                       {section.media && section.media.length > 0 ? (
                          renderMedia(section.media)
                       ) : (
                          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                             <div className="text-gray-300 font-display font-black text-6xl rotate-[-10deg] opacity-10 uppercase select-none leading-none text-center p-8">
                                TRADEPOOL ACADEMY
                             </div>
                          </div>
                       )}
                       <div className="absolute bottom-8 left-8 right-8 bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-white/50 shadow-xl">
                          <h4 className="font-bold text-primary">Join Our Journey</h4>
                          <p className="text-sm text-gray-600 mt-1">Learning together, every single day.</p>
                       </div>
                    </div>
                  </div>
               </div>
            </div>
          </section>
        );

      case 'stats':
        return (
          <section key={section.id} className="py-24 bg-gray-50 border-y border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-12 text-center">
                {(section.description || "2000+ Students | 10+ Expert Mentors | 45% Win-Rate (1:2 RR)").split(/[|;]/).map((stat, i) => {
                  const parts = stat.trim().split(/\s+/);
                  const val = parts[0];
                  const label = parts.slice(1).join(' ');
                  return (
                    <div key={i} className="space-y-2">
                       <div className="text-5xl font-display font-black text-primary">{val}</div>
                       <div className="text-accent font-bold uppercase tracking-widest text-xs">{label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case 'cta':
        return (
          <section key={section.id} className="py-24">
             <div className="max-w-7xl mx-auto px-4">
                <div className="bg-primary p-12 md:p-20 rounded-[3rem] text-center text-white relative overflow-hidden">
                   <div className="absolute inset-0 bg-accent opacity-5 blur-[100px]"></div>
                   <div className="relative z-10">
                      <h2 className="text-3xl md:text-5xl font-display font-black mb-8">{section.title}</h2>
                      <p className="text-gray-400 font-medium mb-10 max-w-2xl mx-auto">{section.description}</p>
                      <div className="flex justify-center gap-4">
                        {section.buttons?.map(btn => renderButton(btn))}
                      </div>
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
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      {sections.map(section => renderSection(section))}
      
      {/* If empty, show a message */}
      {sections.length === 0 && (
         <div className="py-24 text-center text-gray-400">
            No about content configured yet.
         </div>
      )}
    </div>
  );
}
