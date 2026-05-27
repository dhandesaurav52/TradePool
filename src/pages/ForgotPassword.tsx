import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, ArrowLeft, Send, CheckCircle, ShieldAlert, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await resetPassword(email);
      setIsSent(true);
    } catch (err: any) {
      console.error("Reset error:", err);
      if (err.code === 'auth/user-not-found') {
        setError("No account found with this email address.");
      } else if (err.code === 'auth/invalid-email') {
        setError("Please enter a valid email address.");
      } else {
        setError("An unexpected error occurred. Please try again later.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-primary flex items-center justify-center overflow-x-hidden">
      <div className="max-w-md w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-subtle backdrop-blur-xl border border-premium-border rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden"
        >
          {/* Subtle Background Glow */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-accent/20 rounded-full blur-[80px]" />
          
          <div className="relative z-10">
            <Link 
              to="/" 
              className="inline-flex items-center space-x-2 text-text-muted/60 hover:text-text transition-colors mb-8 group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest">Back to portal</span>
            </Link>

            <AnimatePresence mode="wait">
              {!isSent ? (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center border border-accent/20">
                      <Mail className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-black text-text uppercase tracking-tight">Forgot <span className="text-accent">Password?</span></h1>
                      <p className="text-text-muted/70 text-[10px] font-black uppercase tracking-widest">Reset your access via email</p>
                    </div>
                  </div>

                  <p className="text-text-muted/60 text-sm mb-8 leading-relaxed">
                    Enter the email address associated with your account and we'll send you a link to reset your password.
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label className="block text-text-muted/70 text-[10px] font-black uppercase tracking-[0.2em] mb-3 ml-1">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted/60" />
                        <input 
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-subtle border border-premium-border rounded-2xl px-14 py-4 text-text focus:outline-none focus:border-accent transition-all font-medium placeholder:text-text-muted/40"
                          placeholder="name@example.com"
                        />
                      </div>
                    </div>

                    {error && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center space-x-3 text-red-500"
                      >
                        <ShieldAlert className="w-5 h-5 flex-shrink-0" />
                        <span className="text-xs font-bold">{error}</span>
                      </motion.div>
                    )}

                    <button 
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-accent text-primary py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:brightness-110 hover:scale-[1.02] transition-all flex items-center justify-center space-x-3 shadow-xl disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          <span>Send Reset Link</span>
                        </>
                      )}
                    </button>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-4"
                >
                  <div className="w-20 h-20 bg-green-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-green-500/20">
                    <CheckCircle className="w-10 h-10 text-green-500" />
                  </div>
                  <h2 className="text-2xl font-black text-text uppercase tracking-tight mb-4">Reset <span className="text-green-500">Email Sent</span></h2>
                  <p className="text-text-muted/60 text-sm mb-8 leading-relaxed">
                    We've sent password reset instructions to <span className="text-text font-bold">{email}</span>. Please check your inbox and spam folder.
                  </p>
                  <button 
                    onClick={() => setIsSent(false)}
                    className="text-accent text-[10px] font-black uppercase tracking-widest hover:text-text transition-colors"
                  >
                    Didn't receive it? Try again
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
