import { Star, Quote } from 'lucide-react';
import { Testimonial } from '../types';

interface TestimonialCardProps {
  testimonial: Testimonial;
  key?: string | number;
}

export default function TestimonialCard({ testimonial }: TestimonialCardProps) {
  return (
    <div className="premium-card p-10 relative group hover:border-accent/40 transition-all h-full flex flex-col">
      <Quote className="absolute top-8 right-10 w-12 h-12 text-subtle transition-colors group-hover:text-accent/10" />
      
      <div className="flex mb-8">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${i < testimonial.rating ? 'fill-accent text-accent' : 'text-text-muted/20'}`}
          />
        ))}
      </div>
      
      <p className="text-text/80 italic mb-10 leading-relaxed relative z-10 text-lg font-body flex-grow">
        "{testimonial.review}"
      </p>
      
      <div className="flex items-center mt-auto border-t border-premium-border pt-8">
        <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-primary font-black text-lg italic">
          {testimonial.name.charAt(0)}
        </div>
        <div className="ml-4">
          <h4 className="font-display font-black text-text text-lg uppercase italic tracking-tight">{testimonial.name}</h4>
          <p className="text-[10px] text-text-muted font-bold uppercase tracking-[0.2em] mt-1">{testimonial.location}</p>
        </div>
      </div>
    </div>
  );
}
