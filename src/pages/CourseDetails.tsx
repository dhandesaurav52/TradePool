import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS, WHATSAPP_LINK } from '../constants';
import { Course, Lesson } from '../types';
import { PlayCircle, FileText, ChevronRight, ArrowLeft, MessageCircle, Radio } from 'lucide-react';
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
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
            <h2 className="text-2xl font-bold text-primary mb-4">Course not found</h2>
            <Link to="/courses" className="text-accent font-bold hover:underline">Back to all courses</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Live Alert */}
      <AnimatePresence>
        {liveSession?.active && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-red-600 text-white overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Radio className="w-5 h-5 animate-pulse" />
                <span className="text-sm font-bold tracking-tight">MENTOR IS LIVE: {liveSession.title}</span>
              </div>
              <a 
                href={liveSession.link}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white text-red-600 px-5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider hover:bg-gray-100 transition-colors shadow-sm"
              >
                Switch to Live
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Breadcrumbs */}
        <Link to="/courses" className="inline-flex items-center text-sm font-bold text-gray-400 hover:text-primary mb-8 group">
          <ArrowLeft className="w-4 h-4 mr-2 transform group-hover:-translate-x-1 transition-transform" />
          Back to Courses
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content (Video & Lessons) */}
          <div className="lg:col-span-2 space-y-8">
            {activeLesson ? (
              <motion.div
                key={activeLesson.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden"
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
                  <div className="aspect-video bg-primary/5 flex flex-col items-center justify-center p-12 text-center">
                    <PlayCircle className="w-16 h-16 text-primary/10 mb-4" />
                    <p className="text-gray-400 italic">No video content for this lesson.</p>
                  </div>
                )}

                <div className="p-8">
                  <h1 className="text-3xl font-display font-black text-primary mb-4">{activeLesson.title}</h1>
                  {activeLesson.content && (
                    <div className="mt-8 pt-8 border-t border-gray-100">
                      <div className="flex items-center space-x-2 text-[10px] font-black text-accent uppercase tracking-[0.2em] mb-4 italic">
                        <FileText className="w-3 h-3" />
                        <span>Lesson Notes & Material</span>
                      </div>
                      <div className="text-gray-600 leading-relaxed whitespace-pre-wrap text-sm sm:text-base font-sans">
                        {activeLesson.content}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                <PlayCircle className="w-16 h-16 text-gray-100 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-primary mb-2">Welcome to {course.title}</h2>
                <p className="text-gray-500 mb-8 max-w-md mx-auto">This course doesn't have any lessons listed yet. Please check back later or contact support.</p>
                <a href={WHATSAPP_LINK} className="inline-flex items-center justify-center space-x-2 bg-whatsapp text-white px-8 py-3 rounded-full font-bold">
                  <MessageCircle className="w-5 h-5" />
                  <span>Support on WhatsApp</span>
                </a>
              </div>
            )}
          </div>

          {/* Sidebar (List of Lessons) */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm sticky top-32">
              <div className="p-6 border-b border-gray-50">
                <h3 className="text-lg font-bold text-primary">Course Modules</h3>
                <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-bold">Curriculum</p>
              </div>
              
              <div className="p-4 space-y-2">
                {course.lessons && course.lessons.length > 0 ? (
                  course.lessons.map((lesson, index) => (
                    <button
                      key={lesson.id}
                      onClick={() => setActiveLesson(lesson)}
                      className={`w-full flex items-center text-left p-4 rounded-2xl transition-all group ${
                        activeLesson?.id === lesson.id
                        ? 'bg-primary text-white shadow-lg'
                        : 'hover:bg-gray-50 text-gray-600'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-4 flex-shrink-0 font-display font-black text-xs ${
                        activeLesson?.id === lesson.id ? 'bg-accent text-primary' : 'bg-primary/5 text-primary'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-grow min-w-0">
                        <div className="text-sm font-bold truncate">{lesson.title}</div>
                        <div className={`text-[10px] mt-0.5 flex items-center ${activeLesson?.id === lesson.id ? 'text-white/60' : 'text-gray-400'}`}>
                          {lesson.videoUrl ? <PlayCircle className="w-3 h-3 mr-1" /> : <FileText className="w-3 h-3 mr-1" />}
                          {lesson.videoUrl ? 'Video Lesson' : 'Written Content'}
                        </div>
                      </div>
                      <ChevronRight className={`w-4 h-4 ml-2 transition-transform ${activeLesson?.id === lesson.id ? 'rotate-90 text-accent' : 'group-hover:translate-x-1'}`} />
                    </button>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-400 text-sm italic">
                    Curriculum is being updated...
                  </div>
                )}
              </div>

              <div className="p-6 bg-gray-50 rounded-b-3xl border-t border-gray-100">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Course Price</span>
                    <span className="text-xl font-display font-black text-primary">{course.price}</span>
                </div>
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center space-x-2 bg-whatsapp text-white py-4 rounded-xl font-bold shadow-md hover:scale-[1.02] transition-transform"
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
