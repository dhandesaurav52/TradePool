import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users2, Rocket, Heart, Zap, Globe, Briefcase, Plus, ArrowRight } from 'lucide-react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS } from '../constants';
import { JobOpening } from '../types';

export default function Careers() {
  const [roles, setRoles] = useState<JobOpening[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const data = await storage.get<JobOpening>(STORAGE_KEYS.JOB_OPENINGS);
        setRoles(data.filter(role => role.status === 'open'));
      } catch (err) {
        console.error("Failed to fetch roles", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoles();
  }, []);

  const perks = [
    { icon: Zap, title: "High-Growth Environment", desc: "Work with advanced trading technologies and market experts." },
    { icon: Globe, title: "Remote-First Culture", desc: "We believe in results, not fixed desks. Work from anywhere." },
    { icon: Heart, title: "Wellness First", desc: "Health insurance and dedicated 'Market Focus' decompression time." },
    { icon: Rocket, title: "Career Velocity", desc: "Quarterly reviews and uncapped growth for high performers." }
  ];

  return (
    <div className="bg-primary min-h-screen pt-32 pb-24 relative overflow-hidden text-text">
      <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        {/* Hero */}
        <section className="text-center mb-32">
           <motion.div
             initial={{ opacity: 0, y: 30 }}
             animate={{ opacity: 1, y: 0 }}
           >
              <div className="inline-flex items-center space-x-3 px-4 py-1.5 border border-premium-border bg-subtle backdrop-blur-md rounded-full text-accent mb-8 italic">
                <Users2 className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em]">The Inner Circle</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-display font-black text-text mb-12 tracking-tight uppercase italic leading-none">
                CULTURE OF <br/><span className="text-accent">EXCELLENCE</span>
              </h1>
              <p className="text-text-muted text-lg max-w-3xl mx-auto leading-relaxed font-body">
                We're building the future of institutional trading education. Join a team of outliers, visionaries, and traders obsessed with mathematical excellence.
              </p>
           </motion.div>
        </section>

        {/* Perks */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-48">
           {perks.map((perk, i) => (
             <div key={i} className="premium-card p-10 hover:-translate-y-2 transition-all duration-500 group bg-subtle">
                <div className="w-14 h-14 bg-subtle border border-premium-border rounded-2xl flex items-center justify-center mb-8 group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                   <perk.icon className={`w-7 h-7`} />
                </div>
                <h4 className="font-display font-black text-text uppercase text-lg mb-4 tracking-tight italic">{perk.title}</h4>
                <p className="text-text-muted/60 text-[11px] leading-relaxed font-black uppercase tracking-tight italic opacity-60">{perk.desc}</p>
             </div>
           ))}
        </section>

        {/* Culture Quote */}
        <section className="mb-48">
           <div className="premium-card p-16 md:p-32 text-center text-text relative overflow-hidden bg-subtle group border-accent/20">
              <div className="absolute inset-0 bg-premium-grid opacity-10"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent"></div>
              <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 blur-[120px] rounded-full"></div>
              
              <div className="relative z-10">
                <h2 className="text-3xl md:text-5xl font-display font-black uppercase italic mb-12 leading-tight tracking-tighter">
                   "WE DON'T LOOK FOR RESUMES. WE LOOK FOR <br/><span className="text-accent underline underline-offset-8 decoration-accent/20">SKIN IN THE GAME</span>."
                </h2>
                <p className="text-text-muted/70 font-black uppercase tracking-[0.4em] text-[10px] italic">- The TradePool Directive</p>
              </div>
           </div>
        </section>

        {/* Open Roles */}
        <section id="roles">
           <div className="flex items-center justify-between mb-16 pb-8 border-b border-premium-border/10">
              <div>
                <h3 className="text-4xl font-display font-black text-text uppercase italic tracking-tighter">Open Positions</h3>
                <p className="text-text-muted/70 text-[10px] font-black mt-3 uppercase tracking-[0.3em] italic flex items-center">
                   <Briefcase className="w-4 h-4 mr-3 text-accent" />
                   Help us ship the future of trading intelligence
                </p>
              </div>
           </div>

           <div className="space-y-6">
              {loading ? (
                <div className="flex justify-center py-32">
                   <div className="w-12 h-12 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : roles.length > 0 ? (
                roles.map((role) => (
                  <div key={role.id} className="premium-card group p-10 flex flex-col md:flex-row md:items-center justify-between gap-10 hover:border-accent/40 transition-all duration-500 bg-subtle">
                    <div className="flex items-center space-x-8">
                        <div className="w-16 h-16 bg-subtle border border-premium-border rounded-2xl flex items-center justify-center group-hover:bg-accent group-hover:text-primary transition-all duration-500">
                          <Plus className="w-7 h-7" />
                        </div>
                        <div>
                          <h4 className="text-2xl font-display font-black text-text uppercase italic tracking-tight mb-2 group-hover:text-accent transition-colors">{role.title}</h4>
                          <div className="flex flex-wrap items-center gap-6">
                            <span className="text-[10px] font-black text-accent uppercase tracking-[0.3em] italic">{role.department}</span>
                            <span className="text-[10px] text-text-muted/20 font-black uppercase tracking-[0.3em]">•</span>
                            <span className="text-[10px] text-text-muted/65 font-black uppercase tracking-[0.3em] italic">{role.type}</span>
                          </div>
                        </div>
                    </div>
                    <button 
                      onClick={() => {
                        window.location.href = `mailto:careers@tradepoolacademy.com?subject=Job Application: ${role.title}`;
                      }}
                      className="px-12 py-5 bg-accent text-primary rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-text hover:text-primary transition-all shadow-[0_0_30px_rgba(34,197,94,0.2)]"
                    >
                        Apply Now
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-32 premium-card border-dashed bg-subtle/20">
                  <p className="text-text-muted/70 text-[10px] font-black uppercase tracking-[0.4em] italic mb-4">The ranks are currently full</p>
                  <p className="text-text-muted/60 text-sm font-body">No active intel for open roles. Monitor the channel for updates.</p>
                </div>
              )}
           </div>
        </section>

        {/* CTA */}
        <section className="mt-48 text-center pt-32 border-t border-premium-border/10">
           <h3 className="text-3xl font-display font-black text-text uppercase italic mb-6 tracking-tighter">Don't see a fit?</h3>
           <p className="text-text-muted/60 text-lg mb-12 font-body">If you possess elite skills not listed in the protocols, reach out manually.</p>
           <a href="mailto:careers@tradepoolacademy.com" className="inline-flex items-center space-x-4 text-accent font-black uppercase tracking-[0.3em] text-[10px] group italic">
              <span className="group-hover:mr-4 transition-all">Submit Open Application</span>
              <ArrowRight className="w-5 h-5 transform group-hover:scale-125 transition-transform" />
           </a>
        </section>
      </div>
    </div>
  );
}
