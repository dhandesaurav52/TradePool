import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User as UserIcon, Mail, Shield, Calendar, Camera, Save, CheckCircle, ExternalLink } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { updateProfile } from 'firebase/auth';

export default function Profile() {
  const { user, isAdmin } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');

  if (!user) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-6 bg-primary flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Shield className="w-10 h-10 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-text uppercase tracking-widest mb-4">Access Restricted</h1>
          <p className="text-text-muted mb-8 max-w-md mx-auto">Please sign in to view your profile and manage your account.</p>
        </div>
      </div>
    );
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || isUpdating) return;

    setIsUpdating(true);
    try {
      await updateProfile(user, { displayName });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Failed to update profile:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-primary overflow-x-hidden">
      <div className="max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-display font-semibold text-text uppercase tracking-tight mb-4">
            User <span className="text-accent">Profile</span>
          </h1>
          <p className="text-text-muted font-medium uppercase text-xs tracking-wider">
            Manage your personal profile and identity
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Avatar Card */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1"
          >
            <div className="premium-card p-8 lg:sticky lg:top-32">
              <div className="relative group mx-auto w-32 h-32 mb-6">
                <div className="w-full h-full rounded-2xl overflow-hidden border-2 border-accent/20 transition-colors">
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt="" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full bg-accent/10 flex items-center justify-center text-accent">
                      <UserIcon className="w-12 h-12" />
                    </div>
                  )}
                </div>
              </div>

              <div className="text-center mb-8">
                <h3 className="text-xl font-display font-semibold text-text uppercase tracking-wide mb-1">
                  {user.displayName || 'Tradepool User'}
                </h3>
                <div className="flex items-center justify-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                    isAdmin ? 'bg-accent text-primary' : 'bg-subtle text-text-muted'
                  }`}>
                    {isAdmin ? 'Administrator' : 'Student'}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-subtle rounded-xl border border-premium-border/50">
                  <div className="text-text-muted text-[9px] font-bold uppercase tracking-widest mb-1">Account ID</div>
                  <div className="text-text-muted text-[10px] font-mono break-all opacity-80">{user.uid}</div>
                </div>
                <div className="p-4 bg-subtle rounded-xl border border-premium-border/50">
                  <div className="text-text-muted text-[9px] font-bold uppercase tracking-widest mb-1">Joined Date</div>
                  <div className="text-text font-semibold text-sm">
                    {user.metadata.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Settings Form */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 space-y-8"
          >
            {/* General Info */}
            <div className="premium-card p-8 md:p-10">
              <div className="flex items-center space-x-4 mb-8">
                <div className="w-12 h-12 bg-subtle rounded-xl flex items-center justify-center border border-premium-border">
                  <UserIcon className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h2 className="text-xl font-display font-semibold text-text uppercase tracking-wide">Identity <span className="text-accent">Details</span></h2>
                  <p className="text-text-muted text-[10px] font-bold uppercase tracking-wider">Manage your community persona</p>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div>
                  <label className="block text-text-muted text-[10px] font-bold uppercase tracking-wider mb-3 ml-1">Display Name</label>
                  <input 
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-subtle border border-premium-border rounded-xl px-6 py-4 text-text focus:outline-none focus:border-accent transition-all"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label className="block text-text-muted text-[10px] font-bold uppercase tracking-wider mb-3 ml-1">Email Address (Read Only)</label>
                  <div className="relative">
                    <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted/40" />
                    <input 
                      type="email"
                      value={user.email || ''}
                      disabled
                      className="w-full bg-subtle/50 border border-premium-border rounded-xl px-14 py-4 text-text-muted/60 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    disabled={isUpdating}
                    className="w-full md:w-auto bg-accent text-primary px-10 py-5 rounded-full font-bold uppercase tracking-wider text-xs hover:brightness-110 transition-all flex items-center justify-center space-x-3 shadow-lg shadow-accent/10 disabled:opacity-50"
                  >
                    {isUpdating ? (
                      <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>

                {showSuccess && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center space-x-2 text-green-500 mt-4"
                  >
                    <CheckCircle className="w-5 h-5" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Profile updated successfully</span>
                  </motion.div>
                )}
              </form>
            </div>

            {/* Account Status */}
            <div className="premium-card p-8 md:p-10">
              <div className="flex items-center space-x-4 mb-8">
                <div className="w-12 h-12 bg-subtle rounded-xl flex items-center justify-center border border-premium-border">
                  <Shield className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h2 className="text-xl font-display font-semibold text-text uppercase tracking-wide">Account <span className="text-accent">Security</span></h2>
                  <p className="text-text-muted text-[10px] font-bold uppercase tracking-wider">Manage your session status</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between p-6 bg-subtle rounded-xl border border-premium-border/50 gap-4">
                  <div>
                    <h4 className="text-text font-semibold mb-1">Email Verification</h4>
                    <p className="text-text-muted text-xs">Verify your identity for enhanced safety</p>
                  </div>
                  {user.emailVerified ? (
                    <span className="flex items-center space-x-2 bg-green-500/10 text-green-500 px-4 py-2 rounded-lg text-[9px] font-bold uppercase tracking-widest border border-green-500/20">
                      <CheckCircle className="w-3 h-3" />
                      <span>Verified</span>
                    </span>
                  ) : (
                    <button className="bg-accent/10 text-accent px-4 py-2 rounded-lg text-[9px] font-bold uppercase tracking-widest border border-accent/20 hover:bg-accent hover:text-primary transition-all">
                      Verify Now
                    </button>
                  )}
                </div>

                <div className="p-6 bg-subtle rounded-xl border border-premium-border/50">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-text font-semibold">Session Status</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-text-muted">Last Activity</span>
                      <span className="text-text font-mono opacity-60">Today</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
