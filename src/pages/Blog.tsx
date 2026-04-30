import { motion } from 'motion/react';
import { Calendar, User, ArrowRight, ExternalLink } from 'lucide-react';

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
    <div className="bg-white py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-16 text-center max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-block px-4 py-1.5 bg-accent/10 rounded-full text-accent font-bold text-xs uppercase tracking-widest mb-4">
              Daily Insights
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-black text-primary mb-6">
              Trading Academy Blog
            </h1>
            <p className="text-gray-600 leading-relaxed">
              Stay updated with the latest market concepts, trading strategies, and educational deep-dives.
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
              className="group flex flex-col h-full bg-gray-50 rounded-3xl p-8 border border-gray-100 hover:bg-white hover:shadow-2xl hover:border-accent/10 transition-all duration-500"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-accent bg-accent/10 px-3 py-1 rounded-full">
                  {blog.category}
                </span>
                <div className="flex items-center text-xs text-gray-400">
                   <Calendar className="w-3.5 h-3.5 mr-1.5" />
                   {blog.date}
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-primary mb-4 group-hover:text-gold transition-colors leading-snug">
                {blog.title}
              </h3>
              
              <p className="text-gray-600 text-sm leading-relaxed mb-8 flex-grow">
                {blog.excerpt}
              </p>
              
              <div className="mt-auto flex items-center justify-between pt-6 border-t border-gray-200/50">
                <div className="flex items-center text-xs font-semibold text-primary">
                  <User className="w-3.5 h-3.5 mr-1.5 text-accent" />
                  {blog.author}
                </div>
                <a href="#" className="flex items-center text-xs font-bold text-primary hover:text-accent group/btn">
                  Read More
                  <ArrowRight className="ml-1.5 w-3.5 h-3.5 transform group-hover/btn:translate-x-1 transition-transform" />
                </a>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-24 p-12 bg-primary rounded-[3rem] text-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/20 rounded-full blur-[100px]"></div>
          <h2 className="text-3xl font-display font-bold mb-6 relative z-10">Want deeper market analysis?</h2>
          <p className="text-gray-300 mb-10 max-w-xl mx-auto relative z-10 font-medium">
             Join our community groups where we discuss live charts and technical patterns every single day.
          </p>
          <div className="flex justify-center gap-4 relative z-10">
            <a href="#" className="bg-accent text-primary px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform flex items-center">
              Go to Community <ExternalLink className="ml-2 w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
