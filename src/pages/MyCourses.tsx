import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { storage } from '../lib/storage';
import { STORAGE_KEYS } from '../constants';
import { Course, Enrollment } from '../types';
import CourseCard from '../components/CourseCard';
import { useAuth } from '../lib/AuthContext';
import { Loader2, BookOpen, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MyCourses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyCourses = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        // 1. Get enrollments
        const enrollmentsRef = collection(db, STORAGE_KEYS.ENROLLMENTS);
        const q = query(enrollmentsRef, where('userId', '==', user.uid));
        const querySnapshot = await getDocs(q);
        const enrollmentData = querySnapshot.docs.map(doc => doc.data() as Enrollment);
        const courseIds = enrollmentData.map(e => e.courseId);

        if (courseIds.length === 0) {
          setCourses([]);
          setLoading(false);
          return;
        }

        // 2. Get all courses and filter
        const allCourses = await storage.get<Course>(STORAGE_KEYS.COURSES);
        const myCourses = allCourses.filter(c => courseIds.includes(c.id));
        setCourses(myCourses);
      } catch (error) {
        console.error('Failed to fetch enrolled courses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMyCourses();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary pb-32">
      {/* Hero */}
      <section className="relative py-24 overflow-hidden border-b border-premium-border">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_-20%,rgba(34,197,94,0.1),transparent_70%)]" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-display font-black text-text italic tracking-tighter mb-6">
              My <span className="text-accent">Evolution</span>
            </h1>
            <p className="text-gray-400 font-sans max-w-2xl mx-auto text-lg">
              Active operational tracks and curriculum nodes allocated to your profile.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Grid */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        {!user ? (
          <div className="text-center py-20">
            <h3 className="text-2xl font-display font-black text-text mb-4 italic">Authorization Required</h3>
            <p className="text-gray-400 mb-8">Please sign in to view your enrolled tracks.</p>
            <Link to="/admin" className="px-8 py-4 bg-accent text-primary rounded-full font-black uppercase text-xs tracking-widest hover:brightness-110 hover:scale-[1.02] transition-all">
              Redirect to Terminal
            </Link>
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <AnimatePresence>
              {courses.map((course, index) => (
                <CourseCard key={course.id} course={course} index={index} />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-premium-border rounded-[3rem] bg-secondary/20">
            <BookOpen className="w-20 h-20 text-gray-700 mb-8" />
            <h3 className="text-3xl font-display font-black text-text italic mb-4">Zero Enrolled Tracks</h3>
            <p className="text-gray-500 mb-10 max-w-md text-center font-sans">
              Your neural network has not been linked to any institutional tracks. Visit the marketplace to begin your evolution.
            </p>
            <Link 
              to="/courses"
              className="flex items-center gap-3 px-10 py-5 bg-accent/10 border-2 border-accent/20 text-accent rounded-full font-black uppercase text-xs tracking-widest hover:bg-accent hover:text-primary transition-all"
            >
              <span>Explore Marketplace</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
