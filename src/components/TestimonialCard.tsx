import { Star, Quote } from 'lucide-react';
import { Testimonial } from '../types';

interface TestimonialCardProps {
  testimonial: Testimonial;
  key?: string | number;
}

export default function TestimonialCard({ testimonial }: TestimonialCardProps) {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative group hover:border-accent/30 transition-all">
      <Quote className="absolute top-6 right-8 w-8 h-8 text-accent/10 transition-colors group-hover:text-accent/20" />
      
      <div className="flex mb-4">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${i < testimonial.rating ? 'fill-accent text-accent' : 'text-gray-200'}`}
          />
        ))}
      </div>
      
      <p className="text-gray-600 italic mb-6 leading-relaxed relative z-10">
        "{testimonial.review}"
      </p>
      
      <div className="flex items-center mt-auto">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
          {testimonial.name.charAt(0)}
        </div>
        <div className="ml-3">
          <h4 className="font-bold text-primary text-sm">{testimonial.name}</h4>
          <p className="text-xs text-gray-400">{testimonial.location}</p>
        </div>
      </div>
    </div>
  );
}
