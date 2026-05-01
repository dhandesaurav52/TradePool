import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS } from '../constants';
import { Course } from '../types';
import CourseCard from '../components/CourseCard';
import { Search, Filter } from 'lucide-react';

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [filter, setFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await storage.get<Course>(STORAGE_KEYS.COURSES);
        setCourses(data);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="bg-primary min-h-screen pt-48">
        <div className="max-w-7xl mx-auto px-4">
           <div className="h-10 w-48 bg-white/5 mx-auto rounded-full animate-pulse mb-8" />
           <div className="h-20 w-96 bg-white/5 mx-auto rounded-3xl animate-pulse mb-24" />
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             {[1,2,3].map(i => <div key={i} className="h-96 bg-white/5 rounded-3xl animate-pulse" />)}
           </div>
        </div>
      </div>
    );
  }

  const filteredCourses = filter === 'All' 
    ? courses 
    : courses.filter(c => c.level === filter);

  return (
    <div className="bg-primary min-h-screen pt-32 pb-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-premium-grid opacity-20 transition-opacity"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <header className="mb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-block px-4 py-1.5 border border-white/10 bg-white/5 backdrop-blur-md rounded-full text-accent font-black text-[10px] uppercase tracking-[0.3em] mb-8 italic">
              Exclusive Access
            </div>
            <h1 className="text-6xl md:text-9xl font-display font-black text-white mb-6 uppercase tracking-tight italic">
              Mastery <span className="text-accent">Tracks</span>
            </h1>
            <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed font-body text-lg">
              Forge your edge in the global markets with institutional-grade strategy tracks.
            </p>
          </motion.div>
        </header>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-20">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFilter(lvl as any)}
              className={`px-10 py-3 rounded-md text-[10px] font-black uppercase tracking-[0.2em] transition-all border ${
                filter === lvl 
                ? 'bg-accent text-primary border-accent shadow-[0_0_30px_rgba(234,179,8,0.3)]' 
                : 'bg-white/5 text-gray-500 border-white/5 hover:border-white/20 hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        {/* Grid */}
        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {filteredCourses.map((course, i) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <CourseCard course={course} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-32 premium-card">
            <Search className="w-16 h-16 text-white/5 mx-auto mb-6" />
            <h3 className="text-2xl font-display font-black text-white mb-2 uppercase italic">No tracks found</h3>
            <p className="text-gray-500">The market is quiet. Try another filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
