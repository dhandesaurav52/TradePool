import ReactMarkdown from 'react-markdown';
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { PlayCircle, CheckCircle2, ChevronLeft, Menu, X, Clock, User, Award, ArrowLeft, ZoomIn, Maximize2, Loader2 } from 'lucide-react';
import { VideoPlayer } from '../components/VideoPlayer';
import { storage } from '../lib/storage';
import { STORAGE_KEYS } from '../constants';
import { Course, Lesson } from '../types';
import { useAuth } from '../lib/AuthContext';

export default function Learn() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const contentRef = useRef<HTMLDivElement>(null);
  const state = location.state as { initialLessonIndex?: number } | null;

  const scrollToTop = () => {
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToTop();
  }, [activeLesson]);
  useEffect(() => {
    const fetchData = async () => {
      if (!user) {
        navigate('/admin');
        return;
      }

      try {
        // 1. Check enrollment
        const enrollmentsRef = collection(db, STORAGE_KEYS.ENROLLMENTS);
        const q = query(
          enrollmentsRef, 
          where('userId', '==', user.uid), 
          where('courseId', '==', courseId)
        );
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty && !isAdmin) {
          navigate(`/courses/${courseId}`);
          return;
        }

        // 2. Fetch course data
        const courses = await storage.get<Course>(STORAGE_KEYS.COURSES);
        const meta = courses.find(c => c.id === courseId);
        
        if (meta) {
          const lessonsList = await storage.getLessons(courseId);
          const currentCourse = { ...meta, lessons: lessonsList };
          setCourse(currentCourse);
          if (lessonsList.length > 0) {
            const initialIndex = state?.initialLessonIndex ?? 0;
            const lessonToSet = lessonsList[initialIndex] || lessonsList[0];
            setActiveLesson(lessonToSet);
          }
        } else {
          navigate('/courses');
        }
      } catch (error) {
        console.error('Failed to fetch learning data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [courseId, user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!course || !activeLesson) return null;

  return (
    <div className="h-screen bg-primary flex overflow-hidden">
      {/* Sidebar Backdrop (Mobile only) */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Course Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 z-[70] w-full max-w-[320px] bg-secondary border-r border-premium-border flex flex-col shadow-2xl lg:shadow-none"
          >
            <div className="p-6 border-b border-premium-border flex items-center justify-between">
              <button 
                onClick={() => navigate(`/courses/${course.id}`)}
                className="flex items-center gap-2 text-[10px] font-black text-text-muted uppercase tracking-widest hover:text-accent transition-colors italic"
              >
                <ArrowLeft size={12} />
                <span>Abort Session</span>
              </button>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="lg:hidden p-2 text-text-muted hover:text-accent"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 py-4 border-b border-premium-border lg:hidden">
              <h2 className="text-xl font-display font-black text-text italic tracking-tighter line-clamp-2">
                {course.title}
              </h2>
            </div>
            
            <div className="flex-grow overflow-y-auto premium-scroll p-4 space-y-2 pb-24">
              <div className="hidden lg:block pb-4">
                <h2 className="text-xl font-display font-black text-text italic tracking-tighter line-clamp-2">
                  {course.title}
                </h2>
              </div>
              {course.lessons.sort((a, b) => a.order - b.order).map((lesson, idx) => (
                <button
                  key={lesson.id}
                  onClick={() => {
                    setActiveLesson(lesson);
                    if (window.innerWidth < 1024) setIsSidebarOpen(false);
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-4 ${
                    activeLesson.id === lesson.id 
                      ? 'bg-accent/10 border-accent/30 text-accent shadow-lg shadow-accent/5' 
                      : 'bg-primary/50 border-premium-border/50 text-text-muted hover:border-accent/40'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg border flex items-center justify-center font-display font-black text-xs ${
                    activeLesson.id === lesson.id ? 'bg-accent text-primary border-accent' : 'bg-secondary border-premium-border/50'
                  }`}>
                    {idx + 1}
                  </div>
                  <div className="flex-grow">
                    <div className="font-bold text-sm line-clamp-1">{lesson.title}</div>
                    <div className="text-[10px] font-mono uppercase tracking-tighter">
                      {lesson.duration || lesson.type}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Learning View */}
      <main className={`flex-grow transition-all flex flex-col ${isSidebarOpen ? 'lg:pl-80' : 'pl-0'}`}>
        {/* Top Control Bar */}
        <div className="h-20 lg:h-16 px-4 md:px-8 flex items-center justify-between border-b border-premium-border bg-primary/50 backdrop-blur-xl sticky top-0 z-40">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
            className="p-2 text-text hover:text-accent hover:bg-accent/10 rounded-lg transition-all"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <div className="flex items-center gap-3 md:gap-6">
             <div className="flex items-center gap-2 text-[8px] md:text-[10px] font-black text-text-muted uppercase tracking-widest">
               <Award size={14} className="text-accent" />
               <span className="hidden sm:inline">Phase:</span> <span>{course.level}</span>
             </div>
             <div className="w-px h-4 bg-premium-border" />
             <div className="flex items-center gap-2 text-[8px] md:text-[10px] font-black text-text-muted uppercase tracking-widest">
               <User size={14} className="text-accent" />
               <span className="hidden sm:inline">Instructor:</span> <span>{course.instructor}</span>
             </div>
          </div>
        </div>

        {/* Lesson Content */}
        <div ref={contentRef} className="flex-grow p-4 md:p-12 overflow-y-auto custom-scrollbar scroll-smooth">
          <div className="max-w-5xl mx-auto space-y-8 md:space-y-12">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-5xl font-display font-black text-text italic tracking-tighter mb-4 leading-tight break-words uppercase">
                {activeLesson.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 md:gap-4 text-text-muted font-mono text-[9px] uppercase tracking-[0.2em] italic">
                <span className="flex items-center gap-2 bg-secondary/70 px-3 py-1 rounded-full border border-premium-border/30 backdrop-blur-sm">
                  <PlayCircle className="w-3 h-3 text-accent" />
                  {activeLesson.type}
                </span>
                {activeLesson.duration && (
                  <span className="flex items-center gap-2 bg-secondary/70 px-3 py-1 rounded-full border border-premium-border/30 backdrop-blur-sm">
                    <Clock className="w-3 h-3 text-accent" />
                    {activeLesson.duration}
                  </span>
                )}
              </div>
            </div>

            {/* Primary Media (Video or Main Image) */}
            {(activeLesson.videoUrl || activeLesson.content) ? (
              <div className="space-y-8">
                {activeLesson.videoUrl && (
                  <div className="aspect-video bg-black rounded-[2.5rem] overflow-hidden border-2 border-premium-border shadow-2xl relative shadow-accent/5">
                    <VideoPlayer url={activeLesson.videoUrl} />
                  </div>
                )}

                {activeLesson.content && activeLesson.type === 'IMAGE' && (
                  <div className="rounded-[2.5rem] overflow-hidden border-2 border-premium-border shadow-2xl bg-secondary/30 relative group cursor-zoom-in" onClick={() => setLightboxImage(activeLesson.content!)}>
                    <img 
                      src={activeLesson.content} 
                      alt={activeLesson.title} 
                      className="w-full h-auto object-contain max-h-[70vh] group-hover:scale-[1.02] transition-transform duration-700" 
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                      <div className="p-4 bg-white/10 backdrop-blur-md rounded-full border border-white/20 scale-90 group-hover:scale-100 transition-all duration-500">
                        <Maximize2 className="w-8 h-8 text-white" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : null}

            {/* Lesson Intelligence / Description */}
            {activeLesson.description && (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="h-[1px] flex-grow bg-premium-border/30"></div>
                  <span className="text-[10px] font-black text-accent uppercase tracking-[0.5em] italic">Operational_Intelligence</span>
                  <div className="h-[1px] flex-grow bg-premium-border/30"></div>
                </div>
                <div className="markdown-content font-sans text-base md:text-lg text-text leading-relaxed px-1 overflow-x-auto max-w-full">
                  <ReactMarkdown>{activeLesson.description}</ReactMarkdown>
                </div>
              </div>
            )}

            {/* Navigation Buttons for Easy Mobile Access */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-12 border-t border-premium-border/30">
              {course.lessons.sort((a,b) => a.order - b.order).findIndex(l => l.id === activeLesson.id) > 0 && (
                <button 
                  onClick={() => {
                    const idx = course.lessons.sort((a,b) => a.order - b.order).findIndex(l => l.id === activeLesson.id);
                    setActiveLesson(course.lessons[idx - 1]);
                  }}
                  className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-secondary border border-premium-border rounded-xl text-[10px] font-black text-text-muted uppercase tracking-widest hover:text-accent hover:border-accent transition-all italic"
                >
                  <ArrowLeft size={16} />
                  <span>PREVIOUS_INTELLIGENCE</span>
                </button>
              )}
              
              {course.lessons.sort((a,b) => a.order - b.order).findIndex(l => l.id === activeLesson.id) < course.lessons.length - 1 && (
                <button 
                  onClick={() => {
                    const idx = course.lessons.sort((a,b) => a.order - b.order).findIndex(l => l.id === activeLesson.id);
                    setActiveLesson(course.lessons[idx + 1]);
                  }}
                  className="w-full sm:w-auto ml-auto flex items-center justify-center gap-3 px-8 py-4 bg-accent text-primary rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all italic shadow-xl shadow-accent/10"
                >
                  <span>NEXT_PHASE</span>
                  <PlayCircle size={16} />
                </button>
              )}
            </div>

            {/* Additional Supporting Visuals */}
            {activeLesson.additionalImages && activeLesson.additionalImages.length > 0 && (
              <div className="space-y-8">
                <div className="flex items-center gap-4">
                  <div className="h-[1px] flex-grow bg-premium-border/30"></div>
                  <span className="text-[10px] font-black text-text-muted uppercase tracking-[0.5em]">Supporting_Visuals</span>
                  <div className="h-[1px] flex-grow bg-premium-border/30"></div>
                </div>
                <div className="grid grid-cols-1 gap-8 px-0 sm:px-4">
                  {activeLesson.additionalImages.map((img, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      className="rounded-2xl md:rounded-3xl overflow-hidden border border-premium-border/50 shadow-xl group cursor-zoom-in relative w-full"
                      onClick={() => setLightboxImage(img)}
                    >
                      <img 
                        src={img} 
                        alt={`Supporting visual ${idx + 1}`} 
                        className="w-full h-auto max-h-[80vh] object-contain group-hover:scale-105 transition-transform duration-700 block mx-auto" 
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                         <ZoomIn className="w-8 h-8 text-white" />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Improved Lightbox */}
        <AnimatePresence>
          {lightboxImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 md:p-12"
              onClick={() => setLightboxImage(null)}
            >
              <button 
                className="absolute top-8 right-8 p-4 text-white hover:text-accent bg-white/5 rounded-full backdrop-blur-md border border-white/10 transition-all z-10"
                onClick={() => setLightboxImage(null)}
              >
                <X size={32} />
              </button>
              
              <motion.img
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                src={lightboxImage}
                alt="Enlarged view"
                className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              />
              
              <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-white/40 text-[10px] font-black uppercase tracking-[0.5em] italic pointer-events-none">
                TradePool Intelligence Asset View
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
