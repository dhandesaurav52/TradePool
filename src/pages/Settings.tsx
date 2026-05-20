import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Settings as SettingsIcon, Bell, Moon, Sun, Trash2, ShieldAlert, Check, Loader2 } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { deleteUser } from 'firebase/auth';

export default function Settings() {
  const { user, logout } = useAuth();
  // Load initial theme from localStorage or default to dark
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('theme') as 'dark' | 'light') || 'dark';
  });

  const [notifications, setNotifications] = useState({
    courseUpdates: true,
    marketAlerts: true,
    promotions: false
  });
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleDeleteAccount = async () => {
    if (!user || isDeleting) return;
    
    setIsDeleting(true);
    try {
      // In a real app, you'd also delete their Firestore data here
      await deleteUser(user);
      await logout();
      window.location.href = '/';
    } catch (error: any) {
      console.error("Account deletion failed:", error);
      if (error.code === 'auth/requires-recent-login') {
        alert("For security reasons, you must have logged in recently to delete your account. Please sign out and sign back in, then try again.");
      } else {
        alert("Failed to delete account. Please contact support.");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center bg-primary">
        <div className="text-center">
          <ShieldAlert className="w-16 h-16 text-accent mx-auto mb-4" />
          <h2 className="text-2xl font-black text-text uppercase tracking-widest">Access Denied</h2>
          <p className="text-text-muted/70 mt-2">Sign in to manage your account settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-primary">
      <div className="max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-black text-text uppercase tracking-tighter mb-4">
            Account <span className="text-accent">Settings</span>
          </h1>
          <p className="text-text-muted/60 font-medium tracking-wide uppercase text-xs">
            Personalize your experience and manage your data
          </p>
        </motion.div>

        <div className="space-y-6">
          {/* Appearance Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-subtle backdrop-blur-xl border border-premium-border rounded-3xl p-8"
          >
            <div className="flex items-center space-x-4 mb-8">
              <div className="w-12 h-12 bg-subtle rounded-xl flex items-center justify-center border border-premium-border">
                <SettingsIcon className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h2 className="text-xl font-black text-text uppercase tracking-widest">Appearance</h2>
                <p className="text-text-muted/70 text-[10px] font-black uppercase tracking-[0.2em]">Customize the look and feel</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-6 bg-subtle rounded-2xl border border-premium-border/50">
              <div>
                <h4 className="text-text font-bold mb-1">Color Theme</h4>
                <p className="text-text-muted/60 text-xs">Switch between dark and light modes</p>
              </div>
              <button 
                onClick={toggleTheme}
                className="flex items-center space-x-2 bg-subtle border border-premium-border/30 p-1 rounded-xl"
              >
                <div className={`p-2 rounded-lg transition-all ${theme === 'light' ? 'bg-accent text-primary shadow-lg' : 'text-text-muted/40 hover:text-text'}`}>
                  <Sun className="w-5 h-5" />
                </div>
                <div className={`p-2 rounded-lg transition-all ${theme === 'dark' ? 'bg-accent text-primary shadow-lg' : 'text-text-muted/40 hover:text-text'}`}>
                  <Moon className="w-5 h-5" />
                </div>
              </button>
            </div>
          </motion.div>

          {/* Notifications Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-subtle backdrop-blur-xl border border-premium-border rounded-3xl p-8"
          >
            <div className="flex items-center space-x-4 mb-8">
              <div className="w-12 h-12 bg-subtle rounded-xl flex items-center justify-center border border-premium-border">
                <Bell className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h2 className="text-xl font-black text-text uppercase tracking-widest">Notifications</h2>
                <p className="text-text-muted/70 text-[10px] font-black uppercase tracking-[0.2em]">Control what you hear from us</p>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { id: 'courseUpdates', title: 'Course Content Updates', desc: 'New lessons, materials or quizzes' },
                { id: 'marketAlerts', title: 'Intelligence Hub Alerts', desc: 'Real-time market analysis notifications' },
                { id: 'promotions', title: 'Exclusive Offers', desc: 'Discounts and new course launches' }
              ].map((opt) => (
                <button 
                  key={opt.id}
                  onClick={() => setNotifications(prev => ({ ...prev, [opt.id]: !prev[opt.id as keyof typeof notifications] }))}
                  className="w-full flex items-center justify-between p-6 bg-subtle rounded-2xl border border-premium-border/50 hover:bg-subtle/20 transition-all text-left"
                >
                  <div>
                    <h4 className="text-text font-bold mb-1">{opt.title}</h4>
                    <p className="text-text-muted/40 text-xs">{opt.desc}</p>
                  </div>
                  <div className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${notifications[opt.id as keyof typeof notifications] ? 'bg-accent' : 'bg-premium-border'}`}>
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${notifications[opt.id as keyof typeof notifications] ? 'left-7' : 'left-1'}`} />
                  </div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Data & Security Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-red-500/5 backdrop-blur-xl border border-red-500/10 rounded-3xl p-8"
          >
            <div className="flex items-center space-x-4 mb-8">
              <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center border border-red-500/20">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h2 className="text-xl font-black text-text uppercase tracking-widest">Danger Zone</h2>
                <p className="text-red-500/60 text-[10px] font-black uppercase tracking-[0.2em]">Irreversible account actions</p>
              </div>
            </div>

            <div className="p-8 bg-red-500/10 rounded-2xl border border-red-500/20">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-center md:text-left">
                  <h4 className="text-text font-bold mb-1">Delete Account</h4>
                  <p className="text-text-muted/40 text-xs max-w-sm">
                    Permanently remove your account and all associated data. This action cannot be undone.
                  </p>
                </div>
                
                {confirmDelete ? (
                  <div className="flex items-center space-x-3">
                    <button 
                      onClick={() => setConfirmDelete(false)}
                      className="px-6 py-3 rounded-xl border border-premium-border text-text-muted/60 text-[10px] font-black uppercase tracking-widest hover:bg-subtle"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleDeleteAccount}
                      disabled={isDeleting}
                      className="px-6 py-3 rounded-xl bg-red-500 text-white text-[10px] font-black uppercase tracking-widest hover:bg-red-600 transition-all flex items-center space-x-2"
                    >
                      {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Confirm Delete</span>}
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => setConfirmDelete(true)}
                    className="w-full md:w-auto px-8 py-4 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                  >
                    Delete My Account
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
