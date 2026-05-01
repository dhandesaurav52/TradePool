import { BookOpen, Clock, PlayCircle } from 'lucide-react';
import { Course } from '../types';
import { WHATSAPP_LINK } from '../constants';
import { Link } from 'react-router-dom';

interface CourseCardProps {
  course: Course;
  key?: string | number;
}

export default function CourseCard({ course }: CourseCardProps) {
  return (
    <div className="premium-card group flex flex-col h-full transform transition-all duration-500 hover:-translate-y-2">
      <Link to={`/courses/${course.id}`} className="block overflow-hidden h-56 bg-black relative flex items-center justify-center">
        {course.thumbnail ? (
          <img 
            src={course.thumbnail} 
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-90 group-hover:opacity-100"
            referrerPolicy="no-referrer"
          />
        ) : (
          <BookOpen className="w-12 h-12 text-white/10 group-hover:scale-110 transition-transform" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
        
        <div className="absolute top-6 left-6 px-3 py-1 rounded-sm bg-white text-black text-[9px] font-black uppercase tracking-widest z-10">
          {course.level}
        </div>
        
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-14 h-14 bg-accent rounded-full flex items-center justify-center transform scale-0 group-hover:scale-100 transition-transform duration-500 shadow-[0_0_30px_rgba(234,179,8,0.4)]">
              <PlayCircle className="w-8 h-8 text-primary" />
            </div>
        </div>
      </Link>
      
      <div className="p-8 flex flex-col flex-grow bg-dark-card">
        <Link to={`/courses/${course.id}`}>
          <h3 className="text-2xl font-display font-black text-white mb-4 group-hover:text-accent transition-colors">
            {course.title}
          </h3>
        </Link>
        <p className="text-gray-500 text-sm mb-8 line-clamp-2 leading-relaxed font-body">
          {course.description}
        </p>
        
        <div className="mt-auto space-y-6">
          <div className="flex items-center justify-between text-[11px] font-black text-gray-500 border-t border-white/5 pt-6 uppercase tracking-widest">
            <span className="flex items-center">
              <Clock className="w-4 h-4 mr-2 text-accent" />
              {course.duration}
            </span>
            <span className="text-white text-lg">
              {course.price}
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <Link
              to={`/courses/${course.id}`}
              className="text-center border border-white/10 text-white/60 py-3 rounded-md text-[10px] font-black uppercase tracking-widest hover:bg-white/5 hover:text-white transition-all"
            >
              Curriculum
            </Link>
            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="text-center bg-accent text-primary py-3 rounded-md text-[10px] font-black uppercase tracking-widest hover:bg-white transition-all shadow-xl"
            >
              Enroll Now
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
