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
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col h-full">
      <Link to={`/courses/${course.id}`} className="block overflow-hidden h-48 bg-primary/5 relative flex items-center justify-center">
        {course.thumbnail ? (
          <img 
            src={course.thumbnail} 
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
        ) : (
          <BookOpen className="w-12 h-12 text-primary/20 group-hover:scale-110 transition-transform" />
        )}
        <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider z-10 ${
          course.level === 'Beginner' ? 'bg-green-100 text-green-700' :
          course.level === 'Intermediate' ? 'bg-blue-100 text-blue-700' :
          'bg-purple-100 text-purple-700'
        }`}>
          {course.level}
        </div>
        <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/20 transition-colors flex items-center justify-center">
            <PlayCircle className="w-10 h-10 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </Link>
      
      <div className="p-6 flex flex-col flex-grow">
        <Link to={`/courses/${course.id}`}>
          <h3 className="text-xl font-display font-bold text-primary mb-3 group-hover:text-accent transition-colors">
            {course.title}
          </h3>
        </Link>
        <p className="text-gray-600 text-sm mb-6 line-clamp-2 leading-relaxed">
          {course.description}
        </p>
        
        <div className="mt-auto space-y-4">
          <div className="flex items-center justify-between text-xs font-medium text-gray-500 border-t border-gray-50 pt-4">
            <span className="flex items-center">
              <Clock className="w-3.5 h-3.5 mr-1.5" />
              {course.duration}
            </span>
            <span className="flex items-center text-primary font-bold text-base">
              {course.price}
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <Link
              to={`/courses/${course.id}`}
              className="block text-center border border-gray-200 text-primary py-3 rounded-xl font-bold text-sm hover:bg-gray-50 transition-all active:scale-95"
            >
              Curriculum
            </Link>
            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center bg-primary text-white py-3 rounded-xl font-bold text-sm hover:bg-accent hover:text-primary transition-all shadow-md active:scale-95"
            >
              Enroll
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
