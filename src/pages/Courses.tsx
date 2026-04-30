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

  useEffect(() => {
    const loadData = async () => {
      const data = await storage.get<Course>(STORAGE_KEYS.COURSES);
      setCourses(data);
    };
    loadData();
  }, []);

  const filteredCourses = filter === 'All' 
    ? courses 
    : courses.filter(c => c.level === filter);

  return (
    <div className="bg-gray-50 min-h-screen pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-block px-4 py-1.5 bg-accent/10 rounded-full text-accent font-bold text-xs uppercase tracking-widest mb-4">
              Our Curriculum
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-black text-primary mb-4">
              All Courses
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Explore our comprehensive range of trading courses. From complete beginners to advanced price action traders, we have the right roadmap for you.
            </p>
          </motion.div>
        </header>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFilter(lvl as any)}
              className={`px-8 py-3 rounded-full text-sm font-bold transition-all ${
                filter === lvl 
                ? 'bg-primary text-white shadow-lg scale-105' 
                : 'bg-white text-gray-500 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        {/* Grid */}
        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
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
          <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-200">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-primary mb-2">No courses found</h3>
            <p className="text-gray-500">Try changing your filter settings.</p>
          </div>
        )}
      </div>
    </div>
  );
}
