import React from 'react';
import { motion } from 'motion/react';
import { Shield, Scale, FileText, AlertCircle, Clock } from 'lucide-react';

export default function Terms() {
  return (
    <div className="bg-primary min-h-screen pt-32 pb-24 relative overflow-hidden text-text">
      <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
      
      <div className="max-w-4xl mx-auto px-4 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-24"
        >
          <div className="inline-flex items-center space-x-3 px-4 py-1.5 border border-premium-border bg-subtle backdrop-blur-md rounded-full text-accent mb-8 italic">
            <Scale className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Governance Protocol</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-black text-text mb-10 tracking-tight uppercase italic leading-none">
            TERMS OF <br/><span className="text-accent underline underline-offset-8 decoration-accent/20">OPERATIONS</span>
          </h1>
          <div className="flex items-center justify-center space-x-6 text-text-muted/60 text-[10px] font-black uppercase tracking-[0.3em] italic">
             <div className="flex items-center">
               <Clock className="w-4 h-4 mr-2" />
               Modified: May 2025
             </div>
             <span>•</span>
             <span>System v2.1.0</span>
          </div>
        </motion.div>

        <div className="space-y-16">
          
          <section className="premium-card p-6 md:p-16 relative overflow-hidden bg-subtle border-premium-border/10">
            <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
            <h2 className="text-2xl md:text-3xl font-display font-black text-text uppercase italic mb-8 tracking-tight underline underline-offset-8 decoration-accent/20">1. Operational Bounds</h2>
            <p className="text-text-muted text-base md:text-xl font-body leading-relaxed mb-10 italic">
              By accessing the TradePool Academy main-net, you agree to engage our platform for institutional educational purposes only. Our protocols are tailored for individuals seeking to enhance their strategic delivery through structured intelligence paths.
            </p>
            <ul className="space-y-4 text-[11px] font-black text-text-muted/70 uppercase tracking-[0.2em] italic">
              <li className="flex items-center"><div className="w-2 h-2 bg-accent rounded-full mr-4 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div> Personnel must be at least 18 years of age.</li>
              <li className="flex items-center"><div className="w-2 h-2 bg-accent rounded-full mr-4 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div> Unauthorized decryption of course intel is strictly prohibited.</li>
              <li className="flex items-center"><div className="w-2 h-2 bg-accent rounded-full mr-4 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div> Single-node access per user; protocol violations lead to suspension.</li>
            </ul>
          </section>

          <section className="p-6 md:p-12">
            <h2 className="text-2xl md:text-3xl font-display font-black text-text uppercase italic mb-8 tracking-tight">2. Intelligence Sovereignty</h2>
            <p className="text-text-muted text-base md:text-xl font-body leading-relaxed italic">
              As a node in our trading community, you are responsible for maintaining the encryption integrity of your profile and for all activities that occur under your identifier. We expect absolute professional conduct within our communication channels.
            </p>
            <div className="mt-10 flex gap-6 items-start p-8 bg-accent/5 border border-accent/20 rounded-xl">
               <AlertCircle className="w-6 h-6 text-accent shrink-0 mt-1" />
               <p className="text-[12px] text-accent font-black uppercase tracking-widest italic m-0 opacity-80 leading-relaxed">
                 Failure to comply with community protocols (e.g., noise injection, harassment, or self-promotion) will result in restricted bandwidth.
               </p>
            </div>
          </section>

          <section className="premium-card p-6 md:p-20 relative overflow-hidden bg-subtle border-accent/20 group">
            <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 blur-[120px] rounded-full group-hover:bg-accent/10 transition-all duration-1000"></div>
            <h2 className="text-3xl md:text-4xl font-display font-black text-text uppercase italic mb-10 tracking-tight leading-none">3. Intellectual <br/><span className="text-accent underline underline-offset-8 decoration-accent/20">Protocols</span></h2>
            <p className="text-text-muted text-base md:text-xl font-body leading-relaxed italic mb-12">
              All intelligence provided on TradePool Academy—including video modules, chart data, strategy documents, and proprietary frameworks—is the exclusive sovereignty of the TradePool Collective.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
               <div className="p-8 bg-subtle border border-premium-border rounded-xl hover:border-accent/40 transition-colors">
                 <h4 className="font-display font-black text-text uppercase tracking-widest mb-3 italic">Authorized Access</h4>
                 <p className="text-[10px] text-text-muted/60 font-black uppercase tracking-[0.2em] italic">Personal study and individual market interaction practice only.</p>
               </div>
               <div className="p-8 bg-subtle border border-premium-border rounded-xl hover:border-red-900/40 transition-colors">
                 <h4 className="font-display font-black text-text uppercase tracking-widest mb-3 italic">Black-Box Prohibition</h4>
                 <p className="text-[10px] text-red-900 font-black uppercase tracking-[0.2em] italic">Recording, reselling, or public broadcasting of intelligence is prohibited.</p>
               </div>
            </div>
          </section>

          <section className="p-12">
            <h2 className="text-3xl font-display font-black text-text uppercase italic mb-8 tracking-tight">4. Advisory & Risk Node</h2>
            <p className="text-text-muted text-xl font-body leading-relaxed italic">
              Trading involves substantial capital risk. TradePool Academy is an educational protocol and DOES NOT provide financial advisory, wealth management, or speculative "guaranteed" signals. All deployments based on our intelligence are at the user's sovereign discretion.
            </p>
          </section>

          <section className="premium-card p-12 md:p-16 bg-red-900/5 border-red-900/30">
            <h2 className="text-3xl font-display font-black text-text uppercase italic mb-8 tracking-tight leading-none text-red-600">5. Protocol <br/>Suspension</h2>
            <p className="text-text-muted text-xl font-body leading-relaxed italic mb-10">
              The collective reserves the right to terminate intelligence nodes that:
            </p>
            <ul className="space-y-4 text-[11px] font-black text-red-900 uppercase tracking-[0.2em] italic">
              <li className="flex items-center"><div className="w-2 h-2 bg-red-600 rounded-full mr-4 shadow-[0_0_10px_rgba(220,38,38,0.5)]"></div> Engage in fraudulent transactional activities.</li>
              <li className="flex items-center"><div className="w-2 h-2 bg-red-600 rounded-full mr-4 shadow-[0_0_10px_rgba(220,38,38,0.5)]"></div> Violate Intellectual Property protocols (Reselling Intel).</li>
              <li className="flex items-center"><div className="w-2 h-2 bg-red-600 rounded-full mr-4 shadow-[0_0_10px_rgba(220,38,38,0.5)]"></div> Display non-professional behavior towards mentors or fellow peers.</li>
            </ul>
          </section>

        </div>

        <div className="mt-32 pt-24 border-t border-premium-border/10 text-center pb-12">
           <h3 className="text-4xl font-display font-black text-text uppercase italic mb-8 tracking-tighter leading-none">OPERATIONAL <br/><span className="text-accent underline underline-offset-8 decoration-accent/20">QUERIES?</span></h3>
           <p className="text-text-muted text-xl font-body italic mb-12 max-w-2xl mx-auto">If you have technical questions regarding our legal framework, please connect with our governance desk.</p>
           <div className="flex justify-center">
              <a href="mailto:legal@tradepoolacademy.com" className="px-14 py-6 bg-accent text-primary rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-text hover:text-primary hover:scale-105 transition-all shadow-[0_0_30px_rgba(34,197,94,0.2)]">
                Connect With Legal
              </a>
           </div>
        </div>
      </div>
    </div>
  );
}
