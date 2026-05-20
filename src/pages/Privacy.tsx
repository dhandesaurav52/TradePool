import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Eye, Lock, Database, UserCheck, Mail } from 'lucide-react';

export default function Privacy() {
  return (
    <div className="bg-primary min-h-screen pt-32 pb-24 relative overflow-hidden text-text">
      <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
      
      <div className="max-w-4xl mx-auto px-4 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-24"
        >
          <div className="inline-flex items-center space-x-3 px-4 py-1.5 border border-premium-border bg-subtle backdrop-blur-md rounded-full text-accent mb-8 italic">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Data Integrity Protocol</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-black text-text mb-12 tracking-tight uppercase italic leading-none">
            PRIVACY <br/><span className="text-accent underline underline-offset-8 decoration-accent/20">POLICY</span>
          </h1>
          <p className="text-text-muted text-xl max-w-2xl mx-auto italic font-body leading-relaxed">
            Your trust is our most valuable asset. Learn how we protect your personal intelligence and ensure a secure institutional environment.
          </p>
        </motion.div>

        <div className="space-y-16">
          
          <section className="premium-card p-12 md:p-16 relative overflow-hidden bg-subtle grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
             <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
             <div className="space-y-8 relative z-10">
                <div className="w-16 h-16 bg-subtle border border-premium-border rounded-2xl flex items-center justify-center">
                   <Eye className="w-8 h-8 text-accent" />
                </div>
                <h2 className="text-3xl font-display font-black text-text uppercase italic tracking-tight underline underline-offset-8 decoration-accent/20">Data Harvesting</h2>
                <p className="text-text-muted/60 text-lg leading-relaxed font-body">
                   We only collect intelligence essential to providing our mentorship protocols, such as:
                </p>
                <ul className="space-y-4 text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic">
                   <li className="flex items-center"><UserCheck className="w-5 h-5 mr-4 text-accent" /> Personal Identity (UID, Email)</li>
                   <li className="flex items-center"><Database className="w-5 h-5 mr-4 text-accent" /> Intelligence Progression</li>
                   <li className="flex items-center"><Mail className="w-5 h-5 mr-4 text-accent" /> Protocol History</li>
                </ul>
             </div>
             <div className="relative">
                <div className="aspect-video premium-card overflow-hidden relative group">
                   <div className="absolute inset-0 bg-premium-grid opacity-20"></div>
                   <div className="absolute inset-0 flex items-center justify-center">
                      <Lock className="w-20 h-20 text-accent/20 group-hover:text-accent group-hover:scale-110 transition-all duration-700 animate-pulse" />
                   </div>
                   <div className="absolute bottom-6 left-6 right-6">
                      <div className="h-1 w-full bg-premium-border rounded-full overflow-hidden">
                        <div className="h-full bg-accent animate-ping opacity-30"></div>
                      </div>
                   </div>
                </div>
             </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-3 gap-10">
             {[
               { icon: ShieldCheck, title: "Deployment", text: "We use your data to synchronize your curriculum and provide real-time market alerts." },
               { icon: Lock, title: "Encryption", text: "256-bit military grade encryption for all intelligence transmissions and cloud storage." },
               { icon: UserCheck, title: "Sovereignty", text: "You maintain full sovereignty. Request data scrub or protocol transparency at any time." }
             ].map((item, i) => (
                <div key={i} className="p-10 premium-card hover:-translate-y-2 transition-all duration-500 bg-subtle">
                   <item.icon className="w-10 h-10 text-accent mb-8" />
                   <h4 className="font-display font-black text-text mb-4 uppercase italic tracking-tight text-lg">{item.title}</h4>
                   <p className="text-[12px] text-text-muted font-black uppercase tracking-tight italic leading-relaxed opacity-60">{item.text}</p>
                </div>
             ))}
          </section>

          <section className="premium-card p-12 md:p-20 relative overflow-hidden bg-subtle border-accent/20 group">
             <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
             <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 blur-[120px] rounded-full group-hover:bg-accent/10 transition-all duration-1000"></div>
             <h3 className="text-3xl font-display font-black text-text uppercase italic mb-10 tracking-tight leading-none">Sub-Protocol tracking <span className="text-accent">(Cookies)</span></h3>
             <p className="text-text-muted text-xl leading-relaxed font-body mb-12 relative z-10 italic">
                We use analytical hooks to optimize your user experience and monitor platform throughput. These small payloads allow us to remember your preferences and tailor our trading alerts to your timezone and focus.
             </p>
             <div className="flex flex-wrap gap-4 relative z-10">
                {['Session Intel', 'Analytical Hooks', 'Preference Sync', 'Security Tokens'].map(tag => (
                   <span key={tag} className="px-6 py-2 bg-subtle border border-premium-border rounded-md text-[10px] font-black uppercase tracking-[0.3em] italic text-text-muted group-hover:text-accent transition-colors">{tag}</span>
                ))}
             </div>
          </section>

          <section className="text-center pt-24 border-t border-premium-border/10 pb-12">
             <div className="w-20 h-20 bg-subtle border border-premium-border rounded-full flex items-center justify-center mx-auto mb-10 group hover:border-accent transition-all duration-500">
                <Mail className="w-8 h-8 text-text-muted group-hover:text-accent transition-colors" />
             </div>
             <h4 className="text-2xl font-display font-black text-text uppercase mb-4 italic tracking-tight">Privacy Inquiries?</h4>
             <p className="text-text-muted text-lg font-body italic">Connect with the Data Intelligence Officer at <br/><span className="text-accent font-black tracking-[0.1em] not-italic">privacy@tradepoolacademy.com</span></p>
          </section>

        </div>
      </div>
    </div>
  );
}
