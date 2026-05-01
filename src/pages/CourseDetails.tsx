import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS, WHATSAPP_LINK } from '../constants';
import { Course, Lesson } from '../types';
import { PlayCircle, FileText, ChevronRight, ArrowLeft, MessageCircle, Radio, Image as ImageIcon, Video, Layers, MonitorPlay } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function CourseDetails() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [liveSession, setLiveSession] = useState<{ active: boolean; link: string; title: string } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const [courses, live] = await Promise.all([
        storage.get<Course>(STORAGE_KEYS.COURSES),
        storage.getSettings(STORAGE_KEYS.LIVE_SESSION)
      ]);
      
      const found = courses.find((c) => c.id === id);
      if (found) {
        setCourse(found);
        if (found.lessons && found.lessons.length > 0) {
          setActiveLesson(found.lessons[0]);
        }
      }

      if (live) setLiveSession(live as any);
    };

    loadData();
  }, [id]);

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary text-white">
        <div className="text-center group">
            <h2 className="text-3xl font-display font-black mb-8 uppercase italic">Course not found</h2>
            <Link to="/courses" className="inline-flex items-center text-accent font-black uppercase tracking-[0.2em] text-[10px] hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to tracks
            </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-primary min-h-screen relative overflow-hidden text-white pb-32">
      <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>

      {/* Live Alert */}
      <AnimatePresence>
        {liveSession?.active && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-accent text-primary overflow-hidden relative z-50 shadow-2xl"
          >
            <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center animate-pulse shadow-lg">
                   <Radio className="w-5 h-5 text-white" />
                </div>
                <div>
                   <span className="text-[10px] font-black uppercase tracking-[0.3em] block leading-none">Intelligence Live</span>
                   <span className="font-bold text-sm">{liveSession.title}</span>
                </div>
              </div>
              <a 
                href={liveSession.link}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-primary text-white px-8 py-2.5 rounded-md text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-primary transition-all shadow-xl"
              >
                Join Now
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative z-10">
        {/* Breadcrumbs */}
        <Link to="/courses" className="inline-flex items-center text-[10px] font-black text-gray-500 hover:text-white mb-12 group uppercase tracking-[0.3em] transition-colors">
          <ArrowLeft className="w-4 h-4 mr-3 transform group-hover:-translate-x-1 transition-transform" />
          Back to Mastery Tracks
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Main Content (Video & Lessons) */}
          <div className="lg:col-span-2 space-y-12">
            {activeLesson ? (
              <motion.div
                key={activeLesson.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="premium-card overflow-hidden"
              >
                {activeLesson.videoUrl ? (
                  <div className="aspect-video bg-black w-full relative">
                    <iframe
                      src={activeLesson.videoUrl}
                      className="absolute inset-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={activeLesson.title}
                    />
                  </div>
                ) : (
                  <div className="aspect-video bg-white/5 flex flex-col items-center justify-center p-12 text-center">
                    <PlayCircle className="w-20 h-20 text-white/5 mb-6" />
                    <p className="text-gray-500 italic font-body">No video content for this module.</p>
                  </div>
                )}

                <div className="p-12">
                  <div className="mb-8">
                     <span className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-3 block italic">Module Active</span>
                     <h1 className="text-4xl md:text-5xl font-display font-black text-white italic leading-tight uppercase">{activeLesson.title}</h1>
                  </div>

                  {activeLesson.content && (
                    <div className="mt-12 pt-12 border-t border-white/5">
                      <div className="flex items-center space-x-3 text-[10px] font-black text-accent uppercase tracking-[0.3em] mb-8 italic">
                        <FileText className="w-4 h-4" />
                        <span>Intelligence Report & Material</span>
                      </div>
                      <div className="text-gray-400 leading-relaxed whitespace-pre-wrap text-[17px] font-body">
                        {activeLesson.content}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="premium-card p-20 text-center flex flex-col items-center">
                <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mb-10">
                   <PlayCircle className="w-10 h-10 text-white/20" />
                </div>
                <h2 className="text-4xl font-display font-black text-white mb-6 uppercase italic">Unit {course.title}</h2>
                <p className="text-gray-500 mb-12 max-w-md mx-auto text-lg leading-relaxed font-body">This course track is currently being optimized by the desk. Please stand by or contact support.</p>
                <a href={WHATSAPP_LINK} className="inline-flex items-center justify-center space-x-4 bg-accent text-primary px-12 py-5 rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white transition-all shadow-xl">
                  <MessageCircle className="w-5 h-5" />
                  <span>Request Support</span>
                </a>
              </div>
            )}

            {/* Course Gallery */}
            {(course.gallery && course.gallery.length > 0) && (
              <div className="premium-card p-10 md:p-16">
                <div className="flex items-center justify-between mb-12 pb-6 border-b border-white/5">
                   <div>
                      <h2 className="text-3xl font-display font-black text-white uppercase italic tracking-tighter">Terminal <span className="text-accent">Assets</span></h2>
                      <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em] mt-3 flex items-center">
                        <Layers className="w-4 h-4 mr-3 text-accent" />
                        Visual Evidence & Chart Gallery
                      </p>
                   </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {course.gallery.map((img, idx) => (
                    <motion.div 
                      key={img.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      className="aspect-square bg-black rounded-xl overflow-hidden border border-white/5 group cursor-pointer"
                    >
                      <img 
                        src={img.url} 
                        alt={`Gallery ${idx}`} 
                        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" 
                        referrerPolicy="no-referrer"
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Resources */}
            {(course.additionalVideos && course.additionalVideos.length > 0) && (
              <div className="premium-card p-10 md:p-16">
                 <div className="flex items-center justify-between mb-12 pb-6 border-b border-white/5">
                    <div>
                      <h2 className="text-3xl font-display font-black text-white uppercase italic tracking-tighter">Deep <span className="text-accent">Intel</span></h2>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.3em] mt-3">Supplementary Video Lectures & Materials</p>
                    </div>
                 </div>

                 <div className="space-y-6">
                   {course.additionalVideos.map((item, idx) => (
                     <div key={item.id} className="group p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-accent/40 transition-all flex items-center space-x-8">
                        <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-white group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                           {item.type === 'youtube' || item.type === 'video' ? <MonitorPlay className="w-7 h-7" /> : <ImageIcon className="w-7 h-7" />}
                        </div>
                        <div className="flex-grow">
                           <div className="text-[10px] font-black text-accent uppercase tracking-[0.3em] mb-2 italic">Resource Bundle {idx + 1}</div>
                           <h4 className="font-display font-black text-white text-xl uppercase tracking-tight italic">Supplementary Masterclass</h4>
                        </div>
                        <a 
                          href={item.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center hover:bg-accent hover:text-primary transition-all group-hover:scale-110"
                        >
                          <PlayCircle className="w-6 h-6" />
                        </a>
                     </div>
                   ))}
                 </div>
              </div>
            )}
           </div>

          {/* Sidebar (List of Lessons) */}
          <div className="lg:col-span-1">
            <div className="premium-card sticky top-32">
              <div className="p-8 border-b border-white/5">
                <h3 className="text-2xl font-display font-black text-white uppercase italic tracking-tight">Sequence</h3>
                <p className="text-[10px] text-gray-500 mt-2 uppercase tracking-[0.3em] font-black">Strategic Curriculum</p>
              </div>
              
              <div className="p-4 space-y-2">
                {course.lessons && course.lessons.length > 0 ? (
                  course.lessons.map((lesson, index) => (
                    <button
                      key={lesson.id}
                      onClick={() => setActiveLesson(lesson)}
                      className={`w-full flex items-center text-left p-6 rounded-xl transition-all group ${
                        activeLesson?.id === lesson.id
                        ? 'bg-accent text-primary shadow-[0_0_30px_rgba(234,179,8,0.2)]'
                        : 'hover:bg-white/5 text-gray-500 hover:text-white'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-5 flex-shrink-0 font-display font-black text-sm italic ${
                        activeLesson?.id === lesson.id ? 'bg-primary text-accent' : 'bg-white/5 text-white/20'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-grow min-w-0">
                        <div className="text-sm font-black uppercase tracking-tight truncate italic">{lesson.title}</div>
                        <div className={`text-[10px] mt-1.5 flex items-center font-bold uppercase tracking-[0.1em] ${activeLesson?.id === lesson.id ? 'text-primary/60' : 'text-gray-600'}`}>
                          {lesson.videoUrl ? <PlayCircle className="w-3.5 h-3.5 mr-2" /> : <FileText className="w-3.5 h-3.5 mr-2" />}
                          {lesson.videoUrl ? 'Video Stream' : 'Intel Document'}
                        </div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="text-center py-12 text-gray-600 text-[10px] font-black uppercase tracking-[0.3em] italic">
                    Syncing Intelligence...
                  </div>
                )}
              </div>

              <div className="p-8 bg-black/40 rounded-b-3xl border-t border-white/5">
                <div className="flex items-center justify-between mb-8">
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] italic">Access Fee</span>
                    <span className="text-3xl font-display font-black text-white italic">{course.price}</span>
                </div>
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center space-x-3 bg-accent text-primary py-5 rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white transition-all shadow-[0_0_30px_rgba(234,179,8,0.2)]"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Join Discussion</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
