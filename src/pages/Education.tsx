import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, BarChart3, LineChart, ShieldCheck, Zap, ArrowRight, PlayCircle, Layers, Gem } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Education() {
  const learningRanks = [
    {
      level: 'Novice',
      rank: 'Rank 1',
      title: 'Technical Analysis',
      focus: 'Understanding the Language of Charts',
      desc: 'Master the core pillars: Candlestick patterns, Trendlines, and Support/Resistance zones. This is the foundation of every professional trader.',
      points: ['Candlestick Anatomy', 'Market Structure Basics', 'Volume Analysis']
    },
    {
      level: 'Pro',
      rank: 'Rank 2',
      title: 'Price Action & SMC',
      focus: 'Institutional Liquidity & Behavior',
      desc: 'Move beyond retail indicators. Learn Smart Money Concepts (SMC), Order Blocks, and Liquidity Voids to see where the big players enter.',
      points: ['Order Block Entry', 'Liquidity Grabs', 'Imbalance/FVG']
    },
    {
      level: 'Expert',
      rank: 'Rank 3',
      title: 'Risk Management',
      focus: 'The Math of Longevity',
      desc: 'The only difference between a gambler and a trader is Risk Management. Learn position sizing, R:R calculation, and capital preservation.',
      points: ['1:3 Risk Reward Logic', 'Drawdown Management', 'Position Sizing']
    },
    {
      level: 'Master',
      rank: 'Rank 4',
      title: 'Trading Discipline',
      focus: 'Psychology of the Arena',
      desc: 'Control the monkey mind. Develop a trading plan, maintain a journal, and achieve the emotional detachment required for consistent profit.',
      points: ['Trading Plan Framework', 'Journaling Systems', 'Emotional Bias control']
    }
  ];

  return (
    <div className="bg-primary min-h-screen pt-32 pb-24 relative overflow-hidden text-white">
      <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-32"
        >
          <div className="inline-flex items-center space-x-3 px-4 py-1.5 border border-white/10 bg-white/5 backdrop-blur-md rounded-full text-accent mb-8 italic">
            <BookOpen className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Intelligence Hub</span>
          </div>
          <h1 className="text-6xl md:text-9xl font-display font-black text-white mb-12 tracking-tight uppercase italic leading-none">
            THE TRADING <br/><span className="text-accent">CURRICULUM</span>
          </h1>
          <p className="text-gray-400 text-xl max-w-3xl mx-auto leading-relaxed font-body">
            A structured hierarchy built from institutional logic. Move beyond retail distractions and master the mechanics of price delivery.
          </p>
        </motion.div>

        {/* Pillars Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-48">
           {[
             { icon: BarChart3, label: "Structural Logic", desc: "Understanding Order Flow" },
             { icon: LineChart, label: "Price Action", desc: "Institutional Delivery" },
             { icon: ShieldCheck, label: "Capital Protocols", desc: "Risk Management Systems" },
             { icon: Zap, label: "Performance Edge", desc: "Execution Psychology" }
           ].map((pill, i) => (
             <div key={i} className="premium-card p-10 hover:-translate-y-2 transition-all duration-500 group flex flex-col items-center text-center">
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl mb-8 group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                    <pill.icon className={`w-8 h-8`} />
                </div>
                <h4 className="font-display font-black text-white uppercase text-lg tracking-tight mb-2 italic">{pill.label}</h4>
                <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] italic">{pill.desc}</p>
             </div>
           ))}
        </div>

        {/* Learning Flow */}
        <div className="space-y-48">
          {learningRanks.map((rank, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className={`flex flex-col ${i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-24 items-center`}
            >
              <div className="flex-1 space-y-10">
                 <div className="flex items-center space-x-6">
                    <div className="px-6 py-2 bg-accent text-primary text-[10px] font-black uppercase rounded-md shadow-[0_0_20px_rgba(234,179,8,0.2)]">
                       {rank.level} Tier
                    </div>
                    <span className="text-gray-500 font-black italic uppercase tracking-[0.3em] text-[10px]">{rank.rank} Protocol</span>
                 </div>
                 
                 <h2 className="text-4xl md:text-7xl font-display font-black text-white uppercase tracking-tight italic leading-none">{rank.title}</h2>
                 
                 <div className="p-6 bg-white/5 border-l-4 border-accent rounded-r-xl backdrop-blur-sm">
                    <p className="text-accent font-black text-sm italic uppercase tracking-[0.1em]">{rank.focus}</p>
                 </div>
                 
                 <p className="text-gray-400 leading-relaxed text-xl font-body">{rank.desc}</p>
                 
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {rank.points.map(pt => (
                      <div key={pt} className="flex items-center space-x-4 text-[10px] font-black text-white uppercase tracking-[0.2em] italic">
                         <div className="w-2 h-2 bg-accent rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)]" />
                         <span>{pt}</span>
                      </div>
                    ))}
                 </div>
                 
                 <div className="pt-8">
                    <Link to="/courses" className="inline-flex items-center space-x-4 text-accent font-black uppercase tracking-[0.3em] text-[10px] group italic">
                       <span className="group-hover:mr-4 transition-all">Engage This Intel</span>
                       <ArrowRight className="w-4 h-4 transform group-hover:scale-125 transition-transform" />
                    </Link>
                 </div>
              </div>
              
              <div className="flex-1 relative group w-full">
                 <div className="aspect-[4/3] premium-card overflow-hidden relative group">
                    <div className="absolute inset-0 bg-premium-grid opacity-20"></div>
                    <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-transparent"></div>
                    
                    <div className="absolute inset-0 flex items-center justify-center p-12">
                       <div className="w-full h-full bg-black/40 border border-white/5 rounded-2xl flex flex-col items-center justify-center space-y-6">
                          <Layers className="w-16 h-16 text-accent opacity-20 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" />
                          <div className="text-center group">
                             <h4 className="text-white font-display font-black uppercase tracking-[0.2em] text-sm italic">Terminal Preview</h4>
                             <p className="text-gray-600 text-[10px] font-black uppercase tracking-[0.3em] mt-2 italic group-hover:text-accent transition-colors">Visual Intelligence Unit {i+1}</p>
                          </div>
                       </div>
                    </div>
                    
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <PlayCircle className="w-24 h-24 text-accent shadow-[0_0_50px_rgba(234,179,8,0.4)] transform scale-90 group-hover:scale-100 transition-transform duration-500" />
                    </div>
                 </div>

                 <div className={`absolute ${i % 2 === 0 ? '-bottom-12 -right-12' : '-bottom-12 -left-12'} p-10 bg-black border border-white/10 rounded-2xl shadow-2xl hidden lg:block max-w-[280px] z-20`}>
                    <Gem className="w-10 h-10 text-accent mb-6" />
                    <p className="text-[12px] font-black text-gray-400 uppercase leading-relaxed italic tracking-tighter">Real-world examples and practical insights from the TradePool community inside.</p>
                 </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-64 premium-card p-16 md:p-32 text-center relative overflow-hidden bg-black group border-accent/20">
           <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
           <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-accent/5 via-transparent to-transparent"></div>
           
           <div className="relative z-10">
              <span className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-8 block italic">Career Progression</span>
              <h2 className="text-5xl md:text-[7rem] font-display font-black text-white mb-12 tracking-tight leading-none uppercase italic">READY TO <br/><span className="text-accent">EVOLVE?</span></h2>
              <p className="text-gray-400 text-xl mb-16 max-w-3xl mx-auto leading-relaxed font-body">
                The bridge between retail struggle and institutional mastery. Enter the TradePool network and redefine your edge.
              </p>
              
              <div className="flex flex-wrap justify-center gap-8">
                <Link to="/courses" className="px-14 py-6 bg-accent text-primary rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white hover:scale-105 transition-all shadow-[0_0_30px_rgba(234,179,8,0.2)]">
                  Access Tracks
                </Link>
                <Link to="/contact" className="px-14 py-6 border border-white/20 text-white rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white/5 transition-all">
                  Contact The Desk
                </Link>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
