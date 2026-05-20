import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { storage } from '../lib/storage';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { STORAGE_KEYS } from '../constants';
import { Course, CourseLevel } from '../types';
import CourseCard from '../components/CourseCard';
import { Search, Filter, X } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

const FILTERS: { label: string; value: CourseLevel | 'ALL' }[] = [
  { label: 'All Tracks', value: 'ALL' },
  { label: 'Beginner', value: 'BEGINNER' },
  { label: 'Intermediate', value: 'INTERMEDIATE' },
  { label: 'Advanced', value: 'ADVANCED' },
  { label: 'Professional', value: 'PROFESSIONAL' }
];

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<CourseLevel | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const { user, isAdmin } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch courses
        const coursesData = await storage.get<Course>(STORAGE_KEYS.COURSES);
        setCourses(coursesData.filter(c => (c.isVisible ?? (c as any).published) !== false));

        // Fetch enrollments if user is logged in
        if (user) {
          const enrollmentsRef = collection(db, STORAGE_KEYS.ENROLLMENTS);
          const q = query(enrollmentsRef, where('userId', '==', user.uid));
          const querySnapshot = await getDocs(q);
          const enrolledIds = new Set(querySnapshot.docs.map(doc => doc.data().courseId as string));
          setEnrolledCourseIds(enrolledIds);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleFilterChange = (filter: CourseLevel | 'ALL') => {
    setActiveFilter(filter);
  };

  const filteredCourses = courses.filter(course => {
    // Handle potential casing mismatches or missing level data
    const courseLevel = (course.level || 'BEGINNER').toUpperCase();
    const activeFilterUpper = activeFilter.toUpperCase();
    
    const matchesFilter = activeFilter === 'ALL' || courseLevel === activeFilterUpper;
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          course.shortDescription.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-primary pb-20">
      {/* Hero Header */}
      <section className="relative py-20 overflow-hidden">
        {/* Background Accents */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/3" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary border border-premium-border mb-6 sm:mb-8"
          >
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-[10px] font-black text-text uppercase tracking-[0.3em]">Institutional Curriculum</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-5xl md:text-6xl font-display font-black text-text italic tracking-tighter mb-6 md:mb-8 break-words leading-tight"
          >
            Master the Markets <br className="hidden sm:block" />
            <span className="text-accent underline decoration-4 underline-offset-8">With Precision.</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-xl text-text max-w-2xl mx-auto font-sans leading-relaxed break-words"
          >
            From market structure to institutional liquidity, our tracks are designed to transform retail participants into clinical executioners.
          </motion.p>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="sticky top-[70px] md:top-[90px] z-40 bg-primary/95 backdrop-blur-xl border-y border-premium-border mb-12">
        <div className="max-w-7xl mx-auto px-6 py-4 md:py-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4 lg:gap-1 p-1 bg-secondary border border-premium-border rounded-xl w-full lg:w-auto">
              {FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => handleFilterChange(filter.value)}
                  className={`px-2 md:px-6 py-2.5 rounded-lg text-[8px] md:text-[10px] font-black uppercase tracking-widest transition-all ${
                    activeFilter === filter.value 
                      ? 'bg-accent text-primary shadow-lg shadow-accent/20' 
                      : 'text-text hover:text-accent border border-premium-border/50'
                  }`}
                >
                  {filter.label.split(' ')[0]}
                </button>
              ))}
            </div>

            <div className="relative group w-full lg:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-accent transition-colors" size={18} />
              <input 
                type="text"
                placeholder="Search tracks by title or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-12 py-3 bg-secondary border border-premium-border rounded-xl text-text text-sm focus:outline-none focus:border-accent transition-all placeholder:text-text-muted/60 shadow-inner"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text transition-colors p-1 bg-primary/20 rounded-md"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="max-w-7xl mx-auto px-6">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-secondary border border-premium-border rounded-2xl h-[450px] animate-pulse" />
            ))}
          </div>
        ) : filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredCourses.map((course, index) => (
                <CourseCard 
                  key={course.id} 
                  course={course} 
                  index={index} 
                  isEnrolled={isAdmin || enrolledCourseIds.has(course.id)} 
                />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-secondary border border-premium-border flex items-center justify-center mb-6 text-accent">
              <Filter size={32} />
            </div>
            <h3 className="text-2xl font-display font-black text-text mb-2 italic">Zero Matches Found</h3>
            <p className="text-text-muted font-sans">We couldn't find any tracks matching your current filters or search query.</p>
            <button 
              onClick={() => { setActiveFilter('ALL'); setSearchQuery(''); }}
              className="mt-8 px-8 py-3 bg-accent/10 border border-accent/20 text-accent rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-accent hover:text-primary transition-all"
            >
              Reset Protocols
            </button>
          </motion.div>
        )}
      </section>

    </div>
  );
}
