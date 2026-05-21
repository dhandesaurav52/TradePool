import { motion } from 'motion/react';
import { BookOpen, Clock, BarChart, ArrowRight, ChevronsRight } from 'lucide-react';
import { Course } from '../types';
import { Link } from 'react-router-dom';

interface CourseCardProps {
  course: Course;
  index: number;
  isEnrolled?: boolean;
}

export default function CourseCard({ course, index, isEnrolled }: CourseCardProps) {
  const getLevelColor = (level: string) => {
    const l = level?.toUpperCase();
    switch (l) {
      case 'BEGINNER': return 'text-green-400 bg-green-400/10 border-green-500/20';
      case 'INTERMEDIATE': return 'text-yellow-400 bg-yellow-400/10 border-yellow-500/20';
      case 'PROFESSIONAL': 
      case 'ADVANCED':
      case 'ADVANCE':
        return 'text-red-500 bg-red-500/10 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]';
      default: return 'text-red-500 bg-red-500/10 border-red-500/20';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group bg-secondary border border-premium-border rounded-2xl overflow-hidden hover:border-accent transition-all duration-500"
    >
      <div className="relative aspect-video overflow-hidden">
        <img 
          src={course.thumbnail} 
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute top-4 right-4">
          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getLevelColor(course.level)}`}>
            {course.level}
          </span>
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-xl font-display font-black text-text mb-3 line-clamp-1 group-hover:text-accent transition-colors">
          {course.title}
        </h3>
        <p className="text-text-muted text-sm mb-6 line-clamp-2 font-sans leading-relaxed">
          {course.shortDescription}
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="flex items-center gap-2 text-[10px] text-text-muted font-mono uppercase tracking-tighter">
            <BookOpen size={14} className="text-accent" />
            <span>{course.totalLessons} Lessons</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-text-muted font-mono uppercase tracking-tighter">
            <Clock size={14} className="text-accent" />
            <span>{course.duration}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-premium-border">
          <div className="flex flex-col">
            <span className="text-xs text-text-muted uppercase tracking-widest font-mono">
              {isEnrolled ? 'Enrolled' : (course.isFree || course.price === '0' ? 'Free Access' : 'Premium Access')}
            </span>
            <span className="text-xl font-display font-black text-text">
              {course.isFree || course.price === '0' ? 'FREE' : `₹${course.price}`}
            </span>
          </div>
          <div className="flex gap-2">
            <Link 
              to={`/courses/${course.id}`}
              className={`flex items-center justify-center h-12 rounded-xl transition-all duration-500 overflow-hidden relative group/btn ${
                isEnrolled 
                  ? 'w-12 md:hover:w-36 bg-secondary border border-premium-border text-text hover:border-accent' 
                  : 'w-12 md:hover:w-36 bg-accent text-primary hover:bg-text'
              }`}
            >
              <span className="absolute left-6 opacity-0 group-hover/btn:opacity-100 whitespace-nowrap text-[10px] font-black uppercase tracking-widest transition-all duration-500 transform translate-x-4 group-hover/btn:translate-x-0">
                Details
              </span>
              <ChevronsRight size={18} className="transition-transform duration-500 group-hover/btn:translate-x-10" />
            </Link>

            {isEnrolled && (
              <Link 
                to={`/learn/${course.id}`}
                className="flex items-center justify-center px-6 h-12 rounded-xl bg-accent text-primary font-black uppercase tracking-widest text-[10px] hover:bg-text transition-all shadow-lg shadow-accent/20"
              >
                Resume
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
