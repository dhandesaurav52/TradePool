import { motion } from 'motion/react';
import { Calendar, User, ArrowRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WHATSAPP_LINK } from '../constants';

const STATIC_BLOGS = [
  {
    id: 1,
    title: "How to read a candlestick chart",
    excerpt: "Master the language of the market. Learn how to interpret price action through open, high, low, and close values of candlesticks.",
    date: "Dec 12, 2024",
    author: "Admin",
    category: "Technical Analysis"
  },
  {
    id: 2,
    title: "Top 5 trading mistakes beginners make",
    excerpt: "Avoid the common pitfalls that wipe out trading accounts. We analyze why 90% of traders fail in their first year.",
    date: "Jan 05, 2025",
    author: "Admin",
    category: "Psychology"
  },
  {
    id: 3,
    title: "Understanding support and resistance",
    excerpt: "The bedrock of technical analysis. Discover how to identify key zones where price is likely to pause or reverse.",
    date: "Feb 18, 2025",
    author: "Admin",
    category: "Basics"
  }
];

export default function Blog() {
  return (
    <div className="bg-primary min-h-screen pt-32 pb-24 relative overflow-hidden text-white">
      <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <header className="mb-24 text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-flex items-center space-x-3 px-4 py-1.5 border border-white/10 bg-white/5 backdrop-blur-md rounded-full text-accent mb-8 italic">
              <span className="text-[10px] font-black uppercase tracking-[0.4em]">Daily Intel</span>
            </div>
            <h1 className="text-6xl md:text-9xl font-display font-black text-white mb-12 tracking-tight uppercase italic leading-none">
              MARKET <br/><span className="text-accent underline underline-offset-8 decoration-accent/20">REPORTS</span>
            </h1>
            <p className="text-gray-400 text-xl font-body leading-relaxed">
              Stay updated with the latest market concepts, institutional protocols, and strategic deep-dives from the TradePool desk.
            </p>
          </motion.div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {STATIC_BLOGS.map((blog, i) => (
            <motion.article
              key={blog.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="group flex flex-col h-full premium-card p-10 hover:-translate-y-2 transition-all duration-500"
            >
              <div className="flex items-center justify-between mb-8">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent italic">
                  {blog.category}
                </span>
                <div className="flex items-center text-[10px] text-gray-600 font-bold uppercase tracking-widest">
                   <Calendar className="w-4 h-4 mr-2" />
                   {blog.date}
                </div>
              </div>
              
              <h3 className="text-3xl font-display font-black text-white mb-6 group-hover:text-accent transition-colors leading-none uppercase italic tracking-tight">
                {blog.title}
              </h3>
              
              <p className="text-gray-500 text-lg font-body leading-relaxed mb-10 flex-grow italic">
                {blog.excerpt}
              </p>
              
              <div className="mt-auto flex items-center justify-between pt-8 border-t border-white/5">
                <div className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <User className="w-4 h-4 mr-2 text-accent" />
                  {blog.author}
                </div>
                <Link to="#" className="flex items-center text-[10px] font-black text-white hover:text-accent uppercase tracking-[0.3em] group/btn italic">
                  Read Intel
                  <ArrowRight className="ml-3 w-4 h-4 transform group-hover/btn:translate-x-2 transition-transform" />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-32 premium-card p-16 md:p-24 text-center relative overflow-hidden bg-black group border-accent/20">
          <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 blur-[120px] rounded-full"></div>
          
          <div className="relative z-10">
            <span className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-8 block italic">Community Intel</span>
            <h2 className="text-4xl md:text-6xl font-display font-black text-white italic mb-8 uppercase tracking-tight">WANT DEEPER <br/><span className="text-accent underline underline-offset-8 decoration-accent/20">ANALYSIS?</span></h2>
            <p className="text-gray-400 text-xl font-body mb-12 max-w-2xl mx-auto leading-relaxed">
               Join our community protocols where we discuss live chart delivery and technical patterns every single day.
            </p>
            <div className="flex justify-center gap-8">
              <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="px-14 py-6 bg-accent text-primary rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white hover:scale-105 transition-all shadow-[0_0_30px_rgba(234,179,8,0.2)] flex items-center">
                Access Discussion <ExternalLink className="ml-3 w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
