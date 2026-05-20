import React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, Info, TrendingDown, Scale, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function DisclaimerPage() {
  return (
    <div className="bg-primary min-h-screen pt-32 pb-24 relative overflow-hidden text-text">
      <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
      
      <div className="max-w-4xl mx-auto px-4 relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="premium-card p-6 md:p-24 text-center mb-16 relative overflow-hidden bg-subtle border-red-900/30 group"
        >
          <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/5 blur-[120px] rounded-full group-hover:bg-red-600/10 transition-all duration-1000"></div>
          <div className="w-24 h-24 bg-red-600/10 border border-red-600/20 rounded-full flex items-center justify-center mx-auto mb-10 shadow-[0_0_50px_rgba(220,38,38,0.1)]">
             <AlertTriangle className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-4xl md:text-[5rem] font-display font-black text-text mb-12 tracking-tight uppercase italic leading-none break-words">
            RISK <br/><span className="text-red-600 underline underline-offset-8 decoration-red-600/20">DISCLOSURE</span>
          </h1>
          <p className="text-text-muted/60 text-xl max-w-2xl mx-auto font-body leading-relaxed">
            Trading financial instruments involves significant risk. This disclosure highlights the nature of these risks to ensure you are fully informed before deployment.
          </p>
        </motion.div>

        <div className="space-y-16">
          
          <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
             <div className="premium-card p-12 hover:border-red-900/50 transition-all duration-500 group bg-subtle">
                <TrendingDown className="w-12 h-12 text-red-600 mb-8 group-hover:scale-110 transition-transform" />
                <h2 className="text-2xl font-display font-black text-text uppercase italic mb-4 tracking-tight">Capital at Risk</h2>
                <p className="text-text-muted/60 text-lg leading-relaxed font-body">
                   High-risk trading instruments (Forex, BTC, Gold) can lead to the total loss of your initial capital. Never trade with money you cannot afford to lose.
                </p>
             </div>
             
             <div className="premium-card p-6 md:p-12 hover:border-accent/50 transition-all duration-500 group bg-subtle">
                <Info className="w-12 h-12 text-accent mb-8 group-hover:scale-110 transition-transform" />
                <h2 className="text-2xl font-display font-black text-text uppercase italic mb-4 tracking-tight">No Guarantees</h2>
                <p className="text-text-muted/60 text-lg leading-relaxed font-body">
                   Past performance, backtesting results, or "live signals" provided by TradePool Academy do not guarantee future profitability.
                </p>
             </div>
          </section>

          <section className="premium-card p-12 md:p-20 relative overflow-hidden bg-subtle border-accent/20">
             <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
             <h2 className="text-3xl font-display font-black uppercase italic mb-10 flex items-center tracking-tight">
                <Scale className="w-10 h-10 mr-6 text-accent" />
                Legal <span className="text-accent ml-3">Stewardship</span>
              </h2>
             <div className="space-y-8 text-text-muted/60 text-xl leading-relaxed font-body relative z-10">
                <p>
                   TradePool Academy is an educational institution. We are <span className="text-text font-black italic">NOT SEBI registered</span> (for Indian markets) or equivalent financial advisors. We do not offer investment advice, wealth management, or custodial services.
                </p>
                <p>
                   All information provided—whether via courses, community chats, or live sessions—is for <span className="text-accent underline underline-offset-8 decoration-accent/20 font-black italic">Educational Purposes Only</span>. The user assumes full responsibility for any financial decisions made based on this knowledge.
                </p>
             </div>
          </section>

          <section className="space-y-12">
             <h3 className="text-3xl font-display font-black text-text uppercase text-center italic tracking-tight underline underline-offset-8 decoration-premium-border/10">Key Risk Factors</h3>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  { icon: ShieldAlert, title: "Market Volatility", desc: "Prices can move erratically during news events, slippage, and market gaps." },
                  { icon: ShieldAlert, title: "Leverage Power", desc: "Leverage can magnify profits but also accelerate the loss of your entire account." },
                  { icon: ShieldAlert, title: "Psychology", desc: "Emotional decision-making is the #1 cause of trader failure, regardless of strategy." }
                ].map((risk, i) => (
                  <div key={i} className="p-10 premium-card text-center hover:-translate-y-2 transition-all duration-500 bg-subtle">
                     <risk.icon className="w-8 h-8 text-red-600/50 mx-auto mb-6" />
                     <h4 className="font-display font-black text-text mb-4 text-lg uppercase italic tracking-tight">{risk.title}</h4>
                     <p className="text-[12px] text-text-muted/70 leading-relaxed font-black uppercase tracking-tight italic opacity-60">{risk.desc}</p>
                  </div>
                ))}
             </div>
          </section>

          <section className="premium-card p-12 bg-accent text-primary flex flex-col md:flex-row items-center justify-between shadow-[0_0_50px_rgba(34,197,94,0.2)]">
             <div className="max-w-2xl text-center md:text-left mb-8 md:mb-0">
                <h3 className="text-3xl font-display font-black uppercase italic mb-4 tracking-tight leading-none">Trade Responsibly</h3>
                <p className="text-lg font-bold opacity-80 font-body">By using this platform, you acknowledge and accept all risks associated with financial trading.</p>
             </div>
             <div className="hidden lg:block">
                <CheckCircle2 className="w-20 h-20 opacity-20" />
             </div>
          </section>

        </div>
      </div>
    </div>
  );
}
