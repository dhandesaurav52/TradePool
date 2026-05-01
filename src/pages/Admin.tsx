import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, LogOut, Plus, Edit2, Trash2, BookOpen, MessageSquare, Star, Mail, LayoutDashboard, X, Settings as SettingsIcon, Radio, Layout, Eye, EyeOff, ArrowUp, ArrowDown, Layers, MonitorPlay, Image as ImageIcon, Video, Link as LinkIcon, MoveVertical, Upload, Check, Users, Search, Filter, Camera, Briefcase } from 'lucide-react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS, ADMIN_PASSWORD } from '../constants';
import { Course, Testimonial, Enquiry, LandingPageSection, Advertisement, LandingPageButton, LandingMedia, AnimationStyle, JobOpening } from '../types';
import { auth, db } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

type Tab = 'courses' | 'testimonials' | 'enquiries' | 'landing' | 'about' | 'careers' | 'settings';

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('courses');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{ id: string, type: string } | null>(null);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isAddingCourse, setIsAddingCourse] = useState(false);

  // Data states
  const [courses, setCourses] = useState<Course[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [landingSections, setLandingSections] = useState<LandingPageSection[]>([]);
  const [aboutSections, setAboutSections] = useState<LandingPageSection[]>([]);
  const [jobOpenings, setJobOpenings] = useState<JobOpening[]>([]);
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [liveSession, setLiveSession] = useState({ active: false, link: '', title: '' });
  const [isSaving, setIsSaving] = useState(false);

  // Enquiry Filters
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<'all' | 'new' | 'contacted' | 'resolved'>('all');

  useEffect(() => {
    // Safety timeout to prevent stuck loading screen
    const timeoutId = setTimeout(() => {
      setLoading(false);
    }, 10000);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      clearTimeout(timeoutId);
      try {
        setUser(user);
        if (user) {
          let isDbAdmin = false;
          try {
            const adminDoc = await getDoc(doc(db, 'admins', user.uid));
            isDbAdmin = adminDoc.exists();
          } catch (e) {
            console.error("Admin check failed", e);
          }

          const isHardcodedAdmin = user.email?.trim().toLowerCase() === 'dhandesaurav37@gmail.com';
          
          if (isDbAdmin || isHardcodedAdmin) {
            setIsAdminUser(true);
            await refreshData();
          } else {
            setIsAdminUser(false);
          }
        } else {
          setIsAdminUser(false);
        }
      } catch (err) {
        console.error("Auth state change processing failed", err);
      } finally {
        setLoading(false);
      }
    });
    return () => {
      unsubscribe();
      clearTimeout(timeoutId);
    };
  }, []);

  const refreshData = async () => {
    try {
      const [c, t, e, l, ab, a, live, jobs] = await Promise.all([
        storage.get<Course>(STORAGE_KEYS.COURSES),
        storage.get<Testimonial>(STORAGE_KEYS.TESTIMONIALS),
        storage.get<Enquiry>(STORAGE_KEYS.ENQUIRIES),
        storage.get<LandingPageSection>(STORAGE_KEYS.LANDING_SECTIONS),
        storage.get<LandingPageSection>(STORAGE_KEYS.ABOUT_SECTIONS),
        storage.get<Advertisement>(STORAGE_KEYS.ADS),
        storage.getSettings(STORAGE_KEYS.LIVE_SESSION),
        storage.get<JobOpening>(STORAGE_KEYS.JOB_OPENINGS)
      ]);

      setCourses(c);
      setTestimonials(t);
      setEnquiries(e);
      setLandingSections(l.sort((a, b) => a.order - b.order));
      setAboutSections(ab.sort((a, b) => a.order - b.order));
      setAds(a.sort((a, b) => a.order - b.order));
      setJobOpenings(jobs);
      
      if (live) setLiveSession(live as any);
    } catch (err) {
      console.error("Failed to refresh data", err);
    }
  };

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error("Login failed", error);
      if (error.code === 'auth/popup-blocked') {
        alert("Sign-in popup was blocked by your browser. Please allow popups for this site and try again.");
      } else {
        alert(`Login failed: ${error.message}. Please try again.`);
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleDelete = async (id: string, type: string) => {
    let storageKey = '';
    if (type === 'landing') {
      storageKey = STORAGE_KEYS.LANDING_SECTIONS;
    } else if (type === 'about') {
      storageKey = STORAGE_KEYS.ABOUT_SECTIONS;
    } else if (type === 'ads') {
      storageKey = STORAGE_KEYS.ADS;
    } else {
      storageKey = STORAGE_KEYS[type.toUpperCase() as keyof typeof STORAGE_KEYS];
    }
    
    if (storageKey) {
      try {
        await storage.deleteItem(storageKey, id);
        await refreshData();
        setShowDeleteConfirm(null);
      } catch (e: any) {
        console.error(e);
        let errorMsg = "Unknown error";
        try {
          const err = JSON.parse(e.message || '{}');
          errorMsg = err.error || "Permission denied";
        } catch (parseErr) {
          errorMsg = e.message || "Permission denied";
        }
        alert(`Delete failed: ${errorMsg}. Check if you have admin permissions.`);
      }
    }
  };

  const reorderSection = async (id: string, direction: 'up' | 'down', type: 'landing' | 'about' = 'landing') => {
    const isAbout = type === 'about';
    const list = isAbout ? [...aboutSections] : [...landingSections];
    const storageKey = isAbout ? STORAGE_KEYS.ABOUT_SECTIONS : STORAGE_KEYS.LANDING_SECTIONS;
    const setter = isAbout ? setAboutSections : setLandingSections;
    
    const index = list.findIndex(s => s.id === id);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= list.length) return;
    
    [list[index], list[newIndex]] = [list[newIndex], list[index]];
    
    const updated = list.map((s, i) => ({ ...s, order: i }));
    await storage.set(storageKey, updated);
    setter(updated);
  };

  const toggleVisibility = async (id: string, type: 'landing' | 'about' = 'landing') => {
    const isAbout = type === 'about';
    const list = isAbout ? aboutSections : landingSections;
    const storageKey = isAbout ? STORAGE_KEYS.ABOUT_SECTIONS : STORAGE_KEYS.LANDING_SECTIONS;
    
    const section = list.find(s => s.id === id);
    if (!section) return;

    const updated = { ...section, isVisible: !section.isVisible };
    await storage.saveItem(storageKey, id, updated);
    await refreshData();
  };

  const handleUpdateEnquiry = async (id: string, updates: Partial<Enquiry>) => {
    const enquiry = enquiries.find(e => e.id === id);
    if (!enquiry) return;
    
    const updated = { ...enquiry, ...updates };
    await storage.saveItem(STORAGE_KEYS.ENQUIRIES, id, updated);
    setEnquiries(prev => prev.map(e => e.id === id ? updated : e));
  };

  const handleUpdateJobOpening = async (id: string, updates: Partial<JobOpening>) => {
    const opening = jobOpenings.find(j => j.id === id);
    if (!opening) return;
    
    const updated = { ...opening, ...updates };
    await storage.saveItem(STORAGE_KEYS.JOB_OPENINGS, id, updated);
    setJobOpenings(prev => prev.map(j => j.id === id ? updated : j));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || !isAdminUser) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 z-0 scale-105"
          style={{
            backgroundImage: 'url("https://images.unsplash.com/photo-1611974714658-75d4f11a83e9?q=80&w=2070&auto=format&fit=crop")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(10px) brightness(0.4)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-primary/50 to-transparent z-1" />
        
        {/* Hero Pattern */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 z-2"></div>

        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8 }}
           className="w-full max-w-xl mx-auto premium-card p-12 md:p-20 text-center relative bg-black/40 backdrop-blur-3xl border-white/5 group"
        >
          <div className="absolute inset-0 bg-premium-grid opacity-5 pointer-events-none"></div>
          
          <motion.div 
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            className="w-24 h-24 bg-accent/10 border border-accent/20 rounded-3xl flex items-center justify-center mb-10 mx-auto relative group-hover:border-accent/40 transition-all duration-500 shadow-[0_0_50px_rgba(234,179,8,0.1)]"
          >
            <div className="absolute inset-0 bg-accent/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all" />
            <Lock className="w-10 h-10 text-accent relative z-10" />
          </motion.div>

          <h1 className="text-5xl md:text-6xl font-display font-black text-white mb-4 tracking-tight uppercase italic flex items-center justify-center">
            TRADE<span className="text-accent ml-2">POOL</span>
          </h1>
          <div className="text-[10px] font-black text-accent uppercase tracking-[0.5em] mb-12 opacity-80 italic">
            Institutional Control Unit
          </div>

          <div className="space-y-8">
            <div className="p-8 bg-white/5 border border-white/10 rounded-2xl text-left backdrop-blur-sm group-hover:border-white/20 transition-all duration-500">
              <p className="text-gray-400 text-lg font-body leading-relaxed italic">
                {user 
                  ? 'Your current credentials do not have administrative clearance. Switch nodes or connect with the network architect.' 
                  : 'Welcome back, Mentor. Initialize your intelligence session with your registered Google identity.'
                }
              </p>
            </div>
            
            <button
              onClick={user ? handleLogout : handleLogin}
              className="w-full bg-accent text-primary py-6 rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white hover:scale-[1.02] active:scale-95 transition-all shadow-[0_0_40px_rgba(234,179,8,0.15)] flex items-center justify-center space-x-4 group"
            >
              {user ? (
                <>
                  <LogOut className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
                  <span>Terminate Node</span>
                </>
              ) : (
                <>
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-white rounded-full flex items-center justify-center shadow-lg border border-black/5">
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                  </div>
                  <span>Initialize Portal</span>
                </>
              )}
            </button>

            {!user && (
              <p className="text-[9px] text-gray-600 font-black uppercase tracking-[0.3em] flex items-center justify-center italic opacity-60">
                 Shielded by High-Level Encryption Protocol
              </p>
            )}
          </div>
        </motion.div>

        {/* Decorative elements */}
        <div className="fixed bottom-12 left-12 text-white/10 text-[9px] font-black tracking-[0.4em] hidden lg:block uppercase italic">
          SECURE_AUTH_NODE // SYNC_STABLE_V2
        </div>
        <div className="fixed bottom-12 right-12 text-white/10 text-[9px] font-black tracking-[0.4em] hidden lg:block uppercase italic">
          © 2025 TRADEPOOL COLLECTIVE
        </div>
      </div>
    );
  }

  return (    <div className="min-h-screen bg-primary flex flex-col md:flex-row text-white">
      <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
      
      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-black/40 backdrop-blur-3xl border-r border-white/10 flex flex-col relative z-20">
        <div className="p-10 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-4">
             <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-accent shadow-[0_0_20px_rgba(234,179,8,0.1)]">
                <LayoutDashboard className="w-6 h-6" />
             </div>
             <div className="flex flex-col">
                <span className="font-display font-black text-white uppercase tracking-tight italic text-xl">CONSOLE</span>
                <span className="text-[8px] font-black text-gray-600 uppercase tracking-[0.4em] italic">Intelligence Hub</span>
             </div>
          </div>
          <button onClick={handleLogout} className="text-gray-600 hover:text-red-600 transition-all duration-500 hover:scale-110">
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-grow p-6 space-y-3">
          {(['courses', 'testimonials', 'enquiries', 'landing', 'about', 'careers', 'settings'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-full flex items-center space-x-5 px-6 py-5 rounded-md font-black text-[11px] uppercase tracking-[0.3em] transition-all italic ${
                activeTab === tab 
                ? 'bg-accent text-primary shadow-[0_0_30px_rgba(234,179,8,0.2)] scale-105' 
                : 'text-gray-500 hover:bg-white/5 hover:text-white border border-transparent'
              }`}
            >
              {tab === 'courses' && <BookOpen className="w-5 h-5" />}
              {tab === 'testimonials' && <Star className="w-5 h-5" />}
              {tab === 'enquiries' && <Mail className="w-5 h-5" />}
              {tab === 'landing' && <Layers className="w-5 h-5" />}
              {tab === 'about' && <Users className="w-5 h-5" />}
              {tab === 'careers' && <Briefcase className="w-5 h-5" />}
              {tab === 'settings' && <SettingsIcon className="w-5 h-5" />}
              <span className="capitalize">{tab === 'landing' ? 'Landing' : tab === 'about' ? 'About' : tab}</span>
            </button>
          ))}
        </nav>

        <div className="p-10 border-t border-white/10">
          <div className="flex items-center space-x-3 mb-4">
             <div className="w-2 h-2 bg-accent rounded-full animate-pulse shadow-[0_0_10px_rgba(234,179,8,0.5)]"></div>
             <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Node Stable</span>
          </div>
          <div className="text-[9px] text-gray-600 font-black uppercase tracking-[0.2em] italic">
            Tradepool Console v2.0 <br /> Last Sync: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-6 md:p-16 overflow-y-auto relative z-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-20 pb-10 border-b border-white/5">
           <div>
              <div className="text-accent text-[9px] font-black uppercase tracking-[0.5em] mb-4 italic flex items-center">
                 <div className="w-8 h-[1px] bg-accent mr-3"></div>
                 Operational Sector
              </div>
              <h2 className="text-5xl md:text-7xl font-display font-black text-white uppercase italic tracking-tighter leading-none">
                {activeTab === 'landing' ? 'Landing Page' : activeTab === 'about' ? 'About Page' : activeTab}
              </h2>
           </div>
           
           {activeTab !== 'enquiries' && activeTab !== 'settings' && (
             <button
               onClick={() => {
                 if (activeTab === 'courses') {
                   setEditingItem(null);
                   setIsAddingCourse(true);
                 } else if (activeTab === 'landing' || activeTab === 'about') {
                   setEditingItem({ 
                     id: (activeTab === 'landing' ? 'sec-' : 'about-') + Date.now(), 
                     type: 'hero', 
                     title: '', 
                     description: '', 
                     isVisible: true, 
                     order: (activeTab === 'landing' ? landingSections : aboutSections).length 
                   });
                   setShowModal(true);
                 } else {
                   setEditingItem(null);
                   setShowModal(true);
                 }
               }}
               className="px-12 py-5 bg-accent text-primary rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white hover:scale-105 transition-all shadow-[0_0_30px_rgba(234,179,8,0.2)] flex items-center space-x-3 italic"
             >
               <Plus className="w-5 h-5" />
               <span>Initialize {activeTab === 'courses' ? 'Course' : 'New Node'}</span>
             </button>
           )}
        </header>

        {isAddingCourse || (activeTab === 'courses' && editingItem && !showModal) ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="premium-card bg-black/40 backdrop-blur-3xl border-white/10 p-12 md:p-20 mb-16 relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
            <div className="flex items-start justify-between mb-20 relative z-10">
               <div>
                  <h3 className="text-4xl font-display font-black text-white uppercase italic tracking-tight leading-none group-hover:text-accent transition-colors">
                    {editingItem ? 'Decrypt & Edit Internal Course Intel' : 'Initialize New Academy Curriculum'}
                  </h3>
                  <p className="text-gray-500 text-[11px] font-black uppercase tracking-[0.3em] mt-6 italic flex items-center">
                     <MonitorPlay className="w-4 h-4 mr-3 text-accent" />
                     Configure curriculum parameters, visual guides and intelligence nodes
                  </p>
               </div>
               <button 
                 onClick={() => { setIsAddingCourse(false); setEditingItem(null); }}
                 className="p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-accent hover:text-primary hover:border-accent transition-all group"
               >
                 <X className="w-6 h-6" />
               </button>
            </div>


            <CourseForm 
              initialData={editingItem} 
              isSaving={isSaving}
              onSave={async (data) => {
                if (isSaving) return;
                setIsSaving(true);
                try {
                  const id = (editingItem && editingItem.id) || Date.now().toString();
                  await storage.saveItem(STORAGE_KEYS.COURSES, id, data);
                  await refreshData();
                  setIsAddingCourse(false);
                  setEditingItem(null);
                } catch (e) {
                  console.error(e);
                  alert("Save failed");
                } finally {
                  setIsSaving(false);
                }
              }}
            />
          </motion.div>
        ) : (
          <div className="premium-card bg-black/40 backdrop-blur-3xl border-white/10 rounded-[2rem] shadow-2xl overflow-hidden relative">
            <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
            
            <div className="relative z-10">
          {activeTab === 'landing' && (
             <div className="p-10 space-y-12">
                <div className="flex items-center justify-between">
                   <h3 className="text-2xl font-display font-black text-white uppercase italic tracking-tighter">Operational <span className="text-accent underline underline-offset-8 decoration-accent/20">Sections</span></h3>
                   <div className="text-[10px] font-black text-gray-600 uppercase tracking-[0.4em] italic flex items-center">
                      <MoveVertical className="w-4 h-4 mr-3 text-accent" />
                      Sequence Optimization Active
                   </div>
                </div>

                <div className="space-y-6">
                   {landingSections.map((section, idx) => (
                      <div key={section.id} className={`flex items-center p-8 rounded-xl border transition-all duration-500 group ${section.isVisible ? 'bg-white/5 border-white/10 hover:border-accent/40' : 'bg-black/40 border-white/5 opacity-40'}`}>
                         <div className="flex flex-col space-y-3 mr-8">
                            <button onClick={() => reorderSection(section.id, 'up')} disabled={idx === 0} className="text-gray-600 hover:text-accent disabled:opacity-0 transition-colors"><ArrowUp className="w-5 h-5" /></button>
                            <button onClick={() => reorderSection(section.id, 'down')} disabled={idx === landingSections.length - 1} className="text-gray-600 hover:text-accent disabled:opacity-0 transition-colors"><ArrowDown className="w-5 h-5" /></button>
                         </div>
                         <div className="flex-grow">
                            <div className="flex items-center space-x-4 mb-2">
                               <span className="px-3 py-1 rounded-md bg-accent/10 border border-accent/20 text-accent text-[9px] font-black uppercase tracking-[0.2em] italic">{section.type}</span>
                               <h4 className="font-display font-black text-white uppercase italic tracking-tight text-xl group-hover:text-accent transition-colors truncate max-w-sm">{section.title || (section.type === 'stats' ? section.description : 'Untitled Protocol')}</h4>
                            </div>
                            <div className="text-[9px] text-gray-600 font-black uppercase tracking-[0.3em] italic">Sector ID: {section.id}</div>
                         </div>
                         <div className="flex items-center space-x-4">
                            <button onClick={() => toggleVisibility(section.id)} className={`p-3 rounded-xl border border-white/5 transition-all ${section.isVisible ? 'text-accent bg-accent/5 border-accent/20' : 'text-gray-600 hover:bg-white/5'}`}>
                               {section.isVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                            </button>
                            <button onClick={() => { setEditingItem(section); setShowModal(true); }} className="p-3 text-white/40 hover:text-white hover:bg-white/5 border border-white/5 rounded-xl transition-all">
                               <Edit2 className="w-5 h-5" />
                            </button>
                            <button onClick={() => setShowDeleteConfirm({ id: section.id, type: 'landing' })} className="p-3 text-white/40 hover:text-red-500 hover:bg-red-500/5 border border-white/5 rounded-xl transition-all">
                               <Trash2 className="w-5 h-5" />
                            </button>
                         </div>
                      </div>
                   ))}
                </div>

                <div className="pt-16 border-t border-white/10">
                   <div className="flex items-center justify-between mb-10">
                      <h3 className="text-2xl font-display font-black text-white uppercase italic tracking-tighter">Broadcast <span className="text-accent underline underline-offset-8 decoration-accent/20">Protocols</span></h3>
                      <button 
                        onClick={() => { setEditingItem({ id: 'ad-' + Date.now(), type: 'banner', url: '', redirectLink: '', placement: 'top', isVisible: true, order: 0 }); setShowModal(true); setActiveTab('landing' as any); }} 
                        className="px-8 py-3 bg-white/5 border border-white/10 rounded-md text-[10px] font-black uppercase tracking-[0.3em] italic text-gray-400 hover:text-accent hover:border-accent transition-all"
                      >
                         Configure Advertisements
                      </button>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {ads.map(ad => (
                         <div key={ad.id} className="p-6 rounded-xl border border-white/10 flex items-center space-x-6 bg-white/5 hover:border-accent/20 transition-all group">
                            <div className="w-20 h-16 bg-black border border-white/5 rounded-lg flex items-center justify-center overflow-hidden relative">
                               <div className="absolute inset-0 bg-premium-grid opacity-20"></div>
                               {ad.type === 'banner' ? <ImageIcon className="w-8 h-8 text-gray-600 group-hover:text-accent transition-colors" /> : <Video className="w-8 h-8 text-gray-600 group-hover:text-accent transition-colors" />}
                            </div>
                            <div className="flex-grow">
                               <div className="text-[10px] font-black text-accent uppercase tracking-[0.3em] mb-1 italic">{ad.placement} Node</div>
                               <div className="text-[11px] text-gray-500 font-bold tracking-tight truncate max-w-[180px] italic">{ad.redirectLink}</div>
                            </div>
                            <div className="relative">
                               <div className={`w-3 h-3 rounded-full ${ad.isVisible ? 'bg-accent shadow-[0_0_15px_rgba(234,179,8,0.5)]' : 'bg-gray-800'}`} />
                            </div>
                         </div>
                      ))}
                      {ads.length === 0 && <div className="col-span-2 text-center py-10 bg-white/5 border border-dashed border-white/10 rounded-2xl text-[11px] font-black uppercase tracking-[0.4em] text-gray-600 italic">No broadcast nodes active.</div>}
                   </div>
                </div>
             </div>
          )}

          {activeTab === 'about' && (
             <div className="p-10 space-y-12">
                <div className="flex items-center justify-between">
                   <h3 className="text-2xl font-display font-black text-white uppercase italic tracking-tighter">About <span className="text-accent underline underline-offset-8 decoration-accent/20">Protocols</span></h3>
                   <div className="text-[10px] font-black text-gray-600 uppercase tracking-[0.4em] italic flex items-center">
                      <Layers className="w-4 h-4 mr-3 text-accent" />
                      Sequence Synchronization
                   </div>
                </div>

                <div className="space-y-6">
                   {aboutSections.map((section, idx) => (
                      <div key={section.id} className={`flex items-center p-8 rounded-xl border transition-all duration-500 group ${section.isVisible ? 'bg-white/5 border-white/10 hover:border-accent/40' : 'bg-black/40 border-white/5 opacity-40'}`}>
                         <div className="flex flex-col space-y-3 mr-8">
                            <button onClick={() => reorderSection(section.id, 'up', 'about')} disabled={idx === 0} className="text-gray-600 hover:text-accent disabled:opacity-0 transition-colors"><ArrowUp className="w-5 h-5" /></button>
                            <button onClick={() => reorderSection(section.id, 'down', 'about')} disabled={idx === aboutSections.length - 1} className="text-gray-600 hover:text-accent disabled:opacity-0 transition-colors"><ArrowDown className="w-5 h-5" /></button>
                         </div>
                         <div className="flex-grow">
                            <div className="flex items-center space-x-4 mb-2">
                               <span className="px-3 py-1 rounded-md bg-accent/10 border border-accent/20 text-accent text-[9px] font-black uppercase tracking-[0.2em] italic">{section.type}</span>
                               <h4 className="font-display font-black text-white uppercase italic tracking-tight text-xl group-hover:text-accent transition-colors truncate max-w-sm">{section.title || (section.type === 'stats' ? section.description : 'Untitled Component')}</h4>
                            </div>
                            <div className="text-[9px] text-gray-600 font-black uppercase tracking-[0.3em] italic">Structure ID: {section.id}</div>
                         </div>
                         <div className="flex items-center space-x-4">
                            <button onClick={() => toggleVisibility(section.id, 'about')} className={`p-3 rounded-xl border border-white/5 transition-all ${section.isVisible ? 'text-accent bg-accent/5 border-accent/20' : 'text-gray-600 hover:bg-white/5'}`}>
                               {section.isVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                            </button>
                            <button onClick={() => { setEditingItem(section); setShowModal(true); }} className="p-3 text-white/40 hover:text-white hover:bg-white/5 border border-white/5 rounded-xl transition-all">
                               <Edit2 className="w-5 h-5" />
                            </button>
                            <button onClick={() => setShowDeleteConfirm({ id: section.id, type: 'about' })} className="p-3 text-white/40 hover:text-red-500 hover:bg-red-500/5 border border-white/5 rounded-xl transition-all">
                               <Trash2 className="w-5 h-5" />
                            </button>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          )}

          {activeTab === 'settings' && (
            <div className="p-10 md:p-16 space-y-16">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 premium-card p-12 bg-black/40 border-accent/20 relative overflow-hidden group">
                 <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
                 <div className="space-y-4 relative z-10">
                    <div className="text-[9px] font-black text-accent uppercase tracking-[0.5em] italic flex items-center mb-2">
                       <div className="w-8 h-[1px] bg-accent mr-3"></div>
                       Main-Net Presence
                    </div>
                    <h4 className="text-4xl font-display font-black text-white uppercase italic tracking-tight leading-none group-hover:text-accent transition-colors flex items-center">
                      <Radio className={`w-8 h-8 mr-4 ${liveSession.active ? 'text-red-600 animate-pulse' : 'text-gray-600'}`} />
                      Live Network Broadcast
                    </h4>
                    <p className="text-gray-500 text-lg font-body italic leading-relaxed max-w-xl">Initialize global synchronization protocols across the entire architecture. Real-time metrics will be prioritized.</p>
                 </div>
                 <button 
                   onClick={async () => {
                     const updated = { ...liveSession, active: !liveSession.active };
                     setLiveSession(updated);
                     await storage.saveSettings(STORAGE_KEYS.LIVE_SESSION, updated);
                   }}
                   className={`px-16 py-6 rounded-md text-[11px] font-black uppercase tracking-[0.4em] transition-all relative z-10 italic overflow-hidden group ${
                     liveSession.active 
                     ? 'bg-red-600 text-white shadow-[0_0_40px_rgba(220,38,38,0.3)] scale-105' 
                     : 'bg-accent text-primary hover:bg-white shadow-[0_0_30px_rgba(234,179,8,0.2)]'
                   }`}
                 >
                   <span className="relative z-10">{liveSession.active ? 'TERMINATE_LIVE' : 'INITIALIZE_LIVE'}</span>
                 </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                   <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] italic flex items-center">
                     <LinkIcon className="w-4 h-4 mr-3 text-accent" />
                     Broadcast Endpoint (SSL)
                   </label>
                   <input 
                     value={liveSession.link}
                     onChange={async (e) => {
                       const updated = { ...liveSession, link: e.target.value };
                       setLiveSession(updated);
                       await storage.saveSettings(STORAGE_KEYS.LIVE_SESSION, updated);
                     }}
                     className="w-full bg-white/5 border border-white/10 rounded-md px-8 py-6 focus:border-accent text-white outline-none font-mono text-sm transition-all focus:bg-white/10" 
                     placeholder="https://secure.stream.protocol/..."
                   />
                </div>
                <div className="space-y-4">
                   <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] italic flex items-center">
                     <MonitorPlay className="w-4 h-4 mr-3 text-accent" />
                     Protocol Identifier (Topic)
                   </label>
                   <input 
                     value={liveSession.title}
                     onChange={async (e) => {
                       const updated = { ...liveSession, title: e.target.value };
                       setLiveSession(updated);
                       await storage.saveSettings(STORAGE_KEYS.LIVE_SESSION, updated);
                     }}
                     className="w-full bg-white/5 border border-white/10 rounded-md px-8 py-6 focus:border-accent text-white outline-none font-display font-black uppercase italic tracking-widest transition-all focus:bg-white/10" 
                     placeholder="INTELLIGENCE_SESSION_NIFTY50"
                   />
                </div>
              </div>

              <div className="bg-accent/5 border border-accent/20 p-10 rounded-xl flex items-start space-x-6 relative group overflow-hidden">
                 <div className="absolute inset-0 bg-premium-grid opacity-5"></div>
                 <div className="w-14 h-14 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0 text-accent border border-accent/20">
                    <Lock className="w-6 h-6" />
                 </div>
                 <div className="relative z-10">
                    <h5 className="font-display font-black text-white uppercase italic tracking-wider mb-2 text-xl">Governance Protocol Note</h5>
                    <p className="text-gray-500 text-lg font-body italic leading-relaxed">
                      Ensure your broadcast nodes are restricted for authorized intelligence personnel only. 
                      Activating "LIVE" status will trigger a system-wide interrupt for all active nodes.
                    </p>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10">
                    <th className="px-10 py-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] italic">Intelligence Node</th>
                    <th className="px-10 py-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] italic text-center">Depth</th>
                    <th className="px-10 py-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] italic text-center">Protocol Cost</th>
                    <th className="px-10 py-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] italic text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {courses.map((course) => (
                    <tr key={course.id} className="hover:bg-white/5 transition-all duration-300 group">
                      <td className="px-10 py-8">
                        <div className="font-display font-black text-white uppercase italic text-lg tracking-tight group-hover:text-accent transition-colors">{course.title}</div>
                        <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1 italic">{course.duration} Duration</div>
                      </td>
                      <td className="px-10 py-8 text-center">
                        <span className="px-4 py-1.5 rounded-md bg-white/5 border border-white/10 text-accent text-[9px] font-black uppercase tracking-[0.2em] italic">
                          {course.level}
                        </span>
                      </td>
                      <td className="px-10 py-8 text-center font-display font-black text-white uppercase italic">{course.price}</td>
                      <td className="px-10 py-8 text-right">
                         <div className="flex justify-end space-x-3">
                           <button
                             onClick={() => {
                               setEditingItem(course);
                               setIsAddingCourse(false);
                             }}
                             className="p-3 text-white/40 hover:text-accent hover:bg-white/5 rounded-xl transition-all"
                           >
                             <Edit2 className="w-4 h-4" />
                           </button>
                           <button
                             onClick={() => setShowDeleteConfirm({ id: course.id, type: 'courses' })}
                             className="p-3 text-white/40 hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all"
                           >
                             <Trash2 className="w-4 h-4" />
                           </button>
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'testimonials' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10">
                    <th className="px-10 py-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] italic">Intelligence Provider</th>
                    <th className="px-10 py-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] italic">Data Sample</th>
                    <th className="px-10 py-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] italic text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {testimonials.map((t) => (
                    <tr key={t.id} className="hover:bg-white/5 transition-all duration-300 group">
                      <td className="px-10 py-8">
                        <div className="font-display font-black text-white uppercase italic text-lg tracking-tight group-hover:text-accent transition-colors">{t.name}</div>
                        <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1 italic">{t.location}</div>
                      </td>
                      <td className="px-10 py-8">
                        <p className="text-gray-400 text-sm italic font-body max-w-md line-clamp-1 opacity-60">"{t.review}"</p>
                      </td>
                      <td className="px-10 py-8 text-right">
                         <div className="flex justify-end space-x-3">
                           <button
                             onClick={() => {
                               setEditingItem(t);
                               setShowModal(true);
                             }}
                             className="p-3 text-white/40 hover:text-accent hover:bg-white/5 rounded-xl transition-all"
                           >
                             <Edit2 className="w-4 h-4" />
                           </button>
                           <button onClick={() => setShowDeleteConfirm({ id: t.id, type: 'testimonials' })} className="p-3 text-white/40 hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all">
                             <Trash2 className="w-4 h-4" />
                           </button>
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {activeTab === 'enquiries' && (
            <div className="p-10 space-y-10">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="relative flex-grow max-w-xl">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input
                    type="text"
                    placeholder="Search by intelligence source..."
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl pl-14 pr-6 py-4 text-sm text-white focus:border-accent outline-none font-medium backdrop-blur-xl transition-all placeholder:text-white/20"
                  />
                </div>
                <div className="flex items-center space-x-4">
                   <div className="flex items-center space-x-2 text-[10px] font-black text-white/40 uppercase tracking-[0.2em] italic">
                     <Filter className="w-3 h-3" />
                     <span>Filter Status:</span>
                   </div>
                   <select
                     value={enquiryStatusFilter}
                     onChange={(e) => setEnquiryStatusFilter(e.target.value as any)}
                     className="bg-white/5 border border-white/10 rounded-xl px-6 py-3 text-[11px] font-black text-white outline-none focus:border-accent backdrop-blur-xl uppercase tracking-widest cursor-pointer"
                   >
                     <option value="all" className="bg-neutral-900">All Enquiries</option>
                     <option value="new" className="bg-neutral-900">New</option>
                     <option value="contacted" className="bg-neutral-900">Contacted</option>
                     <option value="resolved" className="bg-neutral-900">Resolved</option>
                   </select>
                </div>
              </div>

              <div className="space-y-8">
                {enquiries
                  .filter(e => {
                    const matchesSearch = 
                      e.name.toLowerCase().includes(enquirySearch.toLowerCase()) || 
                      e.email.toLowerCase().includes(enquirySearch.toLowerCase()) || 
                      e.message.toLowerCase().includes(enquirySearch.toLowerCase());
                    const matchesStatus = enquiryStatusFilter === 'all' || e.status === enquiryStatusFilter;
                    return matchesSearch && matchesStatus;
                  })
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((e) => (
                    <div key={e.id} className="premium-card bg-white/5 backdrop-blur-2xl border-white/10 p-10 rounded-[2.5rem] hover:bg-white/[0.07] transition-all group relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-accent/10 transition-colors"></div>
                      
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10 relative">
                        <div className="flex-grow space-y-6">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center space-x-4 mb-2">
                                <h4 className="text-2xl font-display font-black text-white italic tracking-tight">{e.name}</h4>
                                <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.2em] italic ${
                                  e.status === 'resolved' ? 'bg-green-500/20 text-green-400 border border-green-500/20' :
                                  e.status === 'contacted' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/20' :
                                  'bg-accent/20 text-accent border border-accent/20'
                                }`}>
                                  {e.status || 'new'}
                                </span>
                              </div>
                              <div className="text-xs text-white/40 font-bold uppercase tracking-widest flex items-center">
                                <span className="hover:text-accent transition-colors cursor-pointer">{e.email}</span>
                                <span className="mx-2 opacity-20">|</span>
                                <span className="hover:text-accent transition-colors cursor-pointer">{e.phone}</span>
                              </div>
                            </div>
                            <div className="text-right">
                               <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-1 italic">Ingested On</div>
                               <div className="text-xs font-black text-white italic tracking-widest">{new Date(e.date).toLocaleDateString()}</div>
                            </div>
                          </div>

                          <div className="bg-black/20 rounded-3xl p-8 italic text-white/70 text-lg leading-relaxed border border-white/5 group-hover:text-white transition-colors">
                             "{e.message}"
                          </div>

                          <div className="space-y-3">
                             <div className="flex items-center justify-between">
                               <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic flex items-center">
                                 <MessageSquare className="w-3 h-3 mr-2 text-accent" />
                                 Internal intelligence Note
                               </label>
                               <span className="text-[9px] font-mono text-white/10 uppercase tracking-widest">{(e.adminNote || '').length} bits</span>
                             </div>
                             <textarea
                                placeholder="Record follow-up intelligence here..."
                                value={e.adminNote || ''}
                                onChange={(ev) => handleUpdateEnquiry(e.id, { adminNote: ev.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent outline-none min-h-[100px] resize-y font-medium text-white placeholder:text-white/10 transition-all hover:bg-white/[0.02]"
                             />
                          </div>
                        </div>

                        <div className="lg:w-56 flex flex-col space-y-3">
                           <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-3 italic">Set Classification</div>
                           <button 
                             onClick={() => handleUpdateEnquiry(e.id, { status: 'new' })}
                             className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${e.status === 'new' || !e.status ? 'bg-accent text-primary border-accent' : 'bg-white/5 text-white/40 border-white/10 hover:border-accent/40 hover:text-accent'}`}
                           >
                             IDENTIFIED
                           </button>
                           <button 
                             onClick={() => handleUpdateEnquiry(e.id, { status: 'contacted' })}
                             className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${e.status === 'contacted' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white/5 text-white/40 border-white/10 hover:border-blue-500/40 hover:text-blue-400'}`}
                           >
                             CONTACTED
                           </button>
                           <button 
                             onClick={() => handleUpdateEnquiry(e.id, { status: 'resolved' })}
                             className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${e.status === 'resolved' ? 'bg-green-600 text-white border-green-600' : 'bg-white/5 text-white/40 border-white/10 hover:border-green-500/40 hover:text-green-400'}`}
                           >
                             RESOLVED
                           </button>
                           
                           <div className="pt-6 mt-3 border-t border-white/5">
                              <button 
                                onClick={() => setShowDeleteConfirm({ id: e.id, type: 'enquiries' })}
                                className="w-full py-4 rounded-2xl bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all flex items-center justify-center space-x-3 border border-red-500/20"
                              >
                                <Trash2 className="w-4 h-4" />
                                <span>Purge Record</span>
                              </button>
                           </div>
                        </div>
                      </div>
                    </div>
                  ))}
                
                {enquiries.filter(e => {
                    const matchesSearch = 
                      e.name.toLowerCase().includes(enquirySearch.toLowerCase()) || 
                      e.email.toLowerCase().includes(enquirySearch.toLowerCase()) || 
                      e.message.toLowerCase().includes(enquirySearch.toLowerCase());
                    const matchesStatus = enquiryStatusFilter === 'all' || e.status === enquiryStatusFilter;
                    return matchesSearch && matchesStatus;
                }).length === 0 && (
                  <div className="text-center py-32 bg-white/5 rounded-[4rem] border border-dashed border-white/10 backdrop-blur-xl">
                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                      <MessageSquare className="w-10 h-10 text-white/20" />
                    </div>
                    <p className="text-white/30 text-xs font-black uppercase tracking-[0.3em] italic">No intelligence matched current parameters.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'careers' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-separate border-spacing-0">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10">
                    <th className="px-10 py-8 text-[11px] font-black text-white/30 uppercase tracking-[0.3em] italic border-b border-white/10">Designation</th>
                    <th className="px-10 py-8 text-[11px] font-black text-white/30 uppercase tracking-[0.3em] italic text-center border-b border-white/10">Operation Center</th>
                    <th className="px-10 py-8 text-[11px] font-black text-white/30 uppercase tracking-[0.3em] italic text-center border-b border-white/10">Deployment Status</th>
                    <th className="px-10 py-8 text-[11px] font-black text-white/30 uppercase tracking-[0.3em] italic text-right border-b border-white/10">Command</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {jobOpenings.map((jo) => (
                    <tr key={jo.id} className="hover:bg-white/5 transition-all duration-300 group">
                      <td className="px-10 py-8">
                        <div className="font-display font-black text-white uppercase italic text-lg tracking-tight group-hover:text-accent transition-colors">{jo.title}</div>
                        <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest mt-1 italic">{jo.type}</div>
                      </td>
                      <td className="px-10 py-8 text-center">
                        <span className="px-4 py-1.5 rounded-lg bg-accent/10 text-accent text-[10px] font-black uppercase tracking-widest border border-accent/20">
                          {jo.department}
                        </span>
                      </td>
                      <td className="px-10 py-8 text-center">
                        <button 
                          onClick={() => handleUpdateJobOpening(jo.id, { status: jo.status === 'open' ? 'closed' : 'open' })}
                          className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all border ${
                            jo.status === 'open' 
                            ? 'bg-green-500/10 text-green-400 border-green-500/20 hover:bg-green-500/20' 
                            : 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20'
                          }`}
                        >
                          {jo.status}
                        </button>
                      </td>
                      <td className="px-10 py-8 text-right">
                         <div className="flex justify-end space-x-3">
                           <button
                             onClick={() => {
                               setEditingItem(jo);
                               setShowModal(true);
                             }}
                             className="p-3 text-white/20 hover:text-accent hover:bg-accent/10 border border-transparent hover:border-accent/20 rounded-xl transition-all"
                           >
                             <Edit2 className="w-4 h-4" />
                           </button>
                           <button 
                             onClick={() => setShowDeleteConfirm({ id: jo.id, type: 'careers' })} 
                             className="p-3 text-white/20 hover:text-red-500 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-xl transition-all"
                           >
                             <Trash2 className="w-4 h-4" />
                           </button>
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {jobOpenings.length === 0 && (
                <div className="text-center py-32 bg-white/5 border-t border-white/10 italic">
                  <p className="text-white/20 text-xs font-black uppercase tracking-widest">No active job listings in the mainframe.</p>
                </div>
              )}
            </div>
          )}
          </div>
          </div>
        )}
      </main>

      {/* Course/Testimonial Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => window.history.back()}
              className="absolute inset-0 bg-black/95 backdrop-blur-2xl"
            ></motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-4xl bg-[#0a0a0a] border border-white/10 rounded-[3rem] p-12 md:p-20 shadow-[0_0_100px_rgba(0,0,0,1)] overflow-y-auto max-h-[95vh] premium-scroll"
            >
              <button 
                onClick={() => window.history.back()} 
                className="absolute top-10 right-10 p-4 text-white/20 hover:text-accent hover:bg-white/5 rounded-2xl transition-all"
              >
                <X className="w-8 h-8" />
              </button>
              
              <div className="mb-14">
                <div className="text-[10px] font-black text-accent uppercase tracking-[0.4em] mb-4 italic">Command Interface</div>
                <h3 className="text-5xl font-display font-black text-white italic tracking-tighter">
                  {editingItem ? 'Intelligence' : 'Initialize'} {
                    activeTab === 'courses' ? 'Curriculum' : 
                    activeTab === 'testimonials' ? 'Validation' : 
                    activeTab === 'landing' ? 'Segment' :
                    activeTab === 'careers' ? 'Role' : 'Data'
                  }
                </h3>
              </div>
              
              {activeTab === 'testimonials' ? (
                <TestimonialForm 
                  initialData={editingItem}
                  isSaving={isSaving}
                  onSave={async (data) => {
                    if (isSaving) return;
                    setIsSaving(true);
                    try {
                      const id = (editingItem && editingItem.id) || Date.now().toString();
                      await storage.saveItem(STORAGE_KEYS.TESTIMONIALS, id, data);
                      await refreshData();
                      setShowModal(false);
                    } catch (e) {
                      console.error(e);
                      alert("Save failed");
                    } finally {
                      setIsSaving(false);
                    }
                  }}
                />
              ) : activeTab === 'careers' ? (
                <JobOpeningForm
                  initialData={editingItem}
                  isSaving={isSaving}
                  onSave={async (data) => {
                    if (isSaving) return;
                    setIsSaving(true);
                    try {
                      const id = (editingItem && editingItem.id) || Date.now().toString();
                      await storage.saveItem(STORAGE_KEYS.JOB_OPENINGS, id, { ...data, id, postedAt: new Date().toISOString() });
                      await refreshData();
                      setShowModal(false);
                    } catch (e) {
                      console.error(e);
                      alert("Save failed");
                    } finally {
                      setIsSaving(false);
                    }
                  }}
                />
              ) : activeTab === 'landing' ? (
                editingItem?.id?.startsWith('ad-') ? (
                  <AdvertisementForm
                    initialData={editingItem}
                    isSaving={isSaving}
                    onSave={async (data) => {
                      if (isSaving) return;
                      setIsSaving(true);
                      try {
                        const id = editingItem.id;
                        await storage.saveItem(STORAGE_KEYS.ADS, id, data);
                        await refreshData();
                        setShowModal(false);
                      } catch (e) {
                        console.error(e);
                        alert("Save failed");
                      } finally {
                        setIsSaving(false);
                      }
                    }}
                  />
                ) : (
                  <LandingSectionForm
                     initialData={editingItem}
                     isSaving={isSaving}
                     onSave={async (data) => {
                        if (isSaving) return;
                        setIsSaving(true);
                        try {
                          const id = (editingItem && editingItem.id) || data.id || Date.now().toString();
                          const sectionData = { ...data, id };
                          const isAbout = activeTab === 'about';
                          const storageKey = isAbout ? STORAGE_KEYS.ABOUT_SECTIONS : STORAGE_KEYS.LANDING_SECTIONS;
                          const sections = isAbout ? aboutSections : landingSections;
                          
                          if (!editingItem || !editingItem.id) {
                            sectionData.order = sections.length;
                          }
                          await storage.saveItem(storageKey, id, sectionData);
                          await refreshData();
                          setShowModal(false);
                        } catch (e) {
                          console.error(e);
                          alert("Save failed");
                        } finally {
                          setIsSaving(false);
                        }
                     }}
                  />
                )
              ) : null}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteConfirm(null)}
              className="absolute inset-0 bg-black/98 backdrop-blur-3xl"
            ></motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-neutral-900 border border-white/10 p-12 md:p-16 rounded-[3rem] shadow-[0_0_50px_rgba(255,0,0,0.1)] max-w-lg w-full text-center"
            >
              <div className="w-24 h-24 bg-red-500/10 border border-red-500/20 rounded-[2rem] flex items-center justify-center text-red-500 mx-auto mb-10">
                <Trash2 className="w-10 h-10" />
              </div>
              <h3 className="text-3xl font-display font-black text-white mb-4 italic tracking-tighter uppercase tracking-widest">Permanent Erasure</h3>
              <p className="text-white/40 text-sm mb-12 leading-relaxed italic">Are you certain you wish to purge this intelligence from the database? This tactical decision is irreversible.</p>
              <div className="flex space-x-6">
                <button 
                   onClick={() => setShowDeleteConfirm(null)}
                   className="flex-1 px-8 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] bg-white/5 text-white/40 hover:bg-white/10 hover:text-white border border-white/10 transition-all"
                >
                  Abort
                </button>
                <button 
                   onClick={() => handleDelete(showDeleteConfirm.id, showDeleteConfirm.type)}
                   className="flex-1 px-8 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] bg-red-500 text-white hover:bg-red-600 shadow-2xl shadow-red-500/20 transition-all"
                >
                  Execute
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function JobOpeningForm({ initialData, onSave, isSaving }: { initialData: any, onSave: (data: any) => void, isSaving: boolean }) {
  const [formData, setFormData] = useState(initialData || {
    title: '', department: '', type: '', description: '', status: 'open'
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-10">
      <div className="space-y-3">
        <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic px-2">Operational Designation</label>
        <input 
          required 
          value={formData.title} 
          onChange={e => setFormData({ ...formData, title: e.target.value })} 
          className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-lg font-black text-white focus:border-accent outline-none backdrop-blur-xl transition-all placeholder:text-white/10" 
          placeholder="e.g. Master Intelligence Strategist" 
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic px-2 text-left">Sector / Department</label>
          <input required value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:border-accent outline-none font-bold" placeholder="e.g. Tactical Education" />
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic px-2 text-left">Deployment Type</label>
          <input required value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:border-accent outline-none font-bold" placeholder="e.g. Remote / Contract" />
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic px-2">Mission Parameters (Description)</label>
        <textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-6 h-48 resize-none font-medium text-white/80 leading-relaxed focus:border-accent outline-none" placeholder="Detail the strategic objectives and requirements for this role..." />
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic px-2">Initial Deployment Status</label>
        <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as any })} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-black text-white focus:border-accent outline-none cursor-pointer uppercase tracking-widest">
          <option value="open" className="bg-neutral-900">Active / Recruiting</option>
          <option value="closed" className="bg-neutral-900">Inactive / Closed</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="w-full bg-accent text-primary py-6 rounded-2xl font-black uppercase tracking-[0.3em] text-xs hover:bg-white transition-all disabled:opacity-50 shadow-2xl shadow-accent/10"
      >
        {isSaving ? 'Synchronizing Intelligence...' : (initialData ? 'Update Role Parameters' : 'Deploy New Role')}
      </button>
    </form>
  );
}

function CourseForm({ initialData, onSave, isSaving }: { initialData: any, onSave: (data: any) => void, isSaving: boolean }) {
  const [activeFormTab, setActiveFormTab] = useState<'info' | 'media' | 'curriculum'>('info');
  const [formData, setFormData] = useState(initialData || {
    title: '', description: '', duration: '', level: 'Beginner', price: '', thumbnail: '', lessons: [], gallery: [], additionalVideos: []
  });

  const addLesson = () => {
    const newLesson = { id: Date.now().toString(), title: '', videoUrl: '', content: '' };
    setFormData({ ...formData, lessons: [...(formData.lessons || []), newLesson] });
  };

  const updateLesson = (index: number, field: string, value: string) => {
    const lessons = [...(formData.lessons || [])];
    lessons[index] = { ...lessons[index], [field]: value };
    setFormData({ ...formData, lessons });
  };

  const removeLesson = (index: number) => {
    const lessons = [...(formData.lessons || [])];
    lessons.splice(index, 1);
    setFormData({ ...formData, lessons });
  };

  const addGalleryMedia = (type: 'image' | 'video' | 'youtube', list: 'gallery' | 'additionalVideos') => {
    const newItem: LandingMedia = { id: Date.now().toString(), type, url: '' };
    setFormData({ ...formData, [list]: [...(formData[list] || []), newItem] });
  };

  const removeGalleryMedia = (index: number, list: 'gallery' | 'additionalVideos') => {
    const updatedList = [...(formData[list] || [])];
    updatedList.splice(index, 1);
    setFormData({ ...formData, [list]: updatedList });
  };

  const updateGalleryMedia = (index: number, field: string, value: string, list: 'gallery' | 'additionalVideos') => {
    const updatedList = [...(formData[list] || [])];
    updatedList[index] = { ...updatedList[index], [field]: value };
    setFormData({ ...formData, [list]: updatedList });
  };

  const handleBulkGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length === 0) return;

    const newMediaItems: LandingMedia[] = [];
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      
      const compressed = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            const MAX_WIDTH = 1200;
            if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.8));
          };
          img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
      });
      newMediaItems.push({ id: (Date.now() + Math.random()).toString(), type: 'image', url: compressed });
    }
    setFormData({ ...formData, gallery: [...(formData.gallery || []), ...newMediaItems] });
  };

  return (
    <div className="space-y-12">
      {/* Form Navigation Tabs */}
      <div className="flex bg-white/5 p-2 rounded-[2.5rem] border border-white/10 max-w-xl mx-auto mb-20 backdrop-blur-3xl shadow-2xl relative overflow-hidden group">
        <div className="absolute inset-0 bg-premium-grid opacity-5 pointer-events-none"></div>
        {(['info', 'media', 'curriculum'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveFormTab(tab)}
            className={`flex-1 py-5 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.3em] transition-all italic relative z-10 ${
              activeFormTab === tab 
              ? 'bg-accent text-primary shadow-[0_0_30px_rgba(234,179,8,0.3)] scale-105' 
              : 'text-white/30 hover:text-white/60 hover:bg-white/5'
            }`}
          >
            {tab === 'info' ? 'Base Config' : tab === 'media' ? 'Visual Core' : 'Intelligence Path'}
          </button>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-16">
        {activeFormTab === 'info' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-12"
          >
            <div className="md:col-span-2 space-y-4">
              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] italic px-4">Tactical Operational Title</label>
              <input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-3xl px-10 py-6 text-2xl font-black text-white focus:border-accent outline-none backdrop-blur-3xl transition-all placeholder:text-white/5 shadow-inner" placeholder="e.g. Master Institutional Protocol" />
            </div>
            
            <div className="md:col-span-2 space-y-5">
              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] italic text-center block">Cognitive Visual Identifier (Thumbnail)</label>
              <div className="flex items-center justify-center p-16 bg-neutral-900 border-2 border-dashed border-white/10 rounded-[4rem] relative group overflow-hidden hover:border-accent transition-all backdrop-blur-xl shadow-2xl">
                <div className="absolute inset-0 bg-premium-grid opacity-5 pointer-events-none"></div>
                {formData.thumbnail ? (
                  <div className="relative group cursor-pointer z-10 w-full max-w-2xl">
                    <img src={formData.thumbnail} alt="Thumbnail" className="w-full aspect-video object-cover rounded-[2.5rem] shadow-[0_0_80px_rgba(0,0,0,0.6)] border border-white/10 transition-transform duration-700 group-hover:scale-105" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-[2.5rem] transition-all backdrop-blur-sm">
                       <div className="flex flex-col items-center">
                          <Upload className="w-16 h-16 text-accent animate-bounce mb-6" />
                          <span className="text-[12px] font-black text-white uppercase tracking-[0.5em] italic">Replace Visual Node</span>
                       </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-8 cursor-pointer group relative z-10">
                    <div className="w-32 h-32 bg-white/5 rounded-[2.5rem] flex items-center justify-center border border-white/10 group-hover:scale-110 transition-all group-hover:border-accent group-hover:bg-accent/10">
                      <ImageIcon className="w-14 h-14 text-white/10 group-hover:text-accent transition-colors" />
                    </div>
                    <div className="text-center">
                      <span className="text-[12px] font-black text-white/40 uppercase tracking-[0.4em] block mb-4 italic">Deploy 16:9 Identification Asset</span>
                      <span className="text-[10px] text-white/20 font-bold uppercase tracking-widest px-6 py-2 bg-white/5 rounded-full border border-white/5">Supports RAW, PNG, JPG, MAX 2MB</span>
                    </div>
                  </div>
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  className="absolute inset-0 opacity-0 cursor-pointer z-20" 
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const compressed = await new Promise<string>((resolve) => {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        const img = new Image();
                        img.onload = () => {
                          const canvas = document.createElement('canvas');
                          let width = img.width;
                          let height = img.height;
                          const MAX = 1920;
                          if (width > MAX) { height *= MAX / width; width = MAX; }
                          canvas.width = width;
                          canvas.height = height;
                          const ctx = canvas.getContext('2d');
                          ctx?.drawImage(img, 0, 0, width, height);
                          resolve(canvas.toDataURL('image/jpeg', 0.85));
                        };
                        img.src = event.target?.result as string;
                      };
                      reader.readAsDataURL(file);
                    });
                    setFormData({ ...formData, thumbnail: compressed });
                  }} 
                />
              </div>
              <div className="relative group">
                <LinkIcon className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-white/10 group-hover:text-accent transition-colors" />
                <input value={formData.thumbnail} onChange={e => setFormData({ ...formData, thumbnail: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-2xl pl-16 pr-8 py-6 text-[12px] font-mono text-white/30 focus:text-accent focus:border-accent outline-none shadow-inner transition-all placeholder:text-white/5 italic" placeholder="OR PROVIDE DIRECT INTERFACE ENDPOINT (URL)..." />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] italic px-4">Tactical Access Value</label>
              <div className="relative">
                <div className="absolute left-8 top-1/2 -translate-y-1/2 text-accent font-black text-xl italic select-none">₹</div>
                <input required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-[2rem] pl-16 pr-8 py-6 text-2xl font-black text-accent focus:border-accent outline-none font-mono shadow-inner backdrop-blur-xl transition-all" placeholder="2,499" />
              </div>
            </div>
            
            <div className="space-y-4">
              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] italic px-4">Target Proficiency Level</label>
              <select value={formData.level} onChange={e => setFormData({ ...formData, level: e.target.value as any })} className="w-full bg-white/5 border border-white/10 rounded-[2rem] px-10 py-6 text-[11px] font-black text-white focus:border-accent outline-none appearance-none cursor-pointer uppercase tracking-[0.2em] backdrop-blur-xl transition-all">
                <option value="Beginner" className="bg-neutral-900">BEGINNER // SEED LEVEL</option>
                <option value="Intermediate" className="bg-neutral-900">INTERMEDIATE // GROW LEVEL</option>
                <option value="Advanced" className="bg-neutral-900">ADVANCED // HARVEST LEVEL</option>
              </select>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] italic px-4">Temporal Ingestion Load</label>
              <div className="relative">
                <MonitorPlay className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
                <input required value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-[2rem] pl-16 pr-8 py-6 text-base text-white/80 font-bold focus:border-accent outline-none backdrop-blur-xl transition-all" placeholder="e.g. 48h Tactical Immersion" />
              </div>
            </div>

            <div className="md:col-span-2 space-y-4">
              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] italic px-4">Curriculum Executive Summary</label>
              <textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-[3rem] px-10 py-10 h-64 resize-none font-medium text-white/70 leading-relaxed focus:border-accent outline-none backdrop-blur-xl transition-all font-body text-lg shadow-inner" placeholder="Map out the core strategic objectives and value propositions for this curriculum node..." />
            </div>
          </motion.div>
        )}

        {activeFormTab === 'media' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-24"
          >
            {/* Gallery Management */}
            <div className="space-y-10">
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4">
                  <div>
                    <h4 className="text-3xl font-display font-black text-white uppercase italic tracking-tighter">Visual Intelligence Lab</h4>
                    <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.4em] mt-2 italic flex items-center">
                       <ImageIcon className="w-3.5 h-3.5 mr-3 text-accent" />
                       Static Graphical Intel Mapping
                    </p>
                  </div>
                  <div className="flex space-x-6">
                    <label className="bg-white/5 border border-white/10 text-white/60 px-8 py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] cursor-pointer hover:bg-white/10 hover:text-white transition-all shadow-xl backdrop-blur-md flex items-center">
                      <Upload className="w-4 h-4 mr-3" />
                      Bulk Ingest Assets
                      <input type="file" multiple accept="image/*" className="hidden" onChange={handleBulkGalleryUpload} />
                    </label>
                    <button type="button" onClick={() => addGalleryMedia('image', 'gallery')} className="bg-accent text-primary px-8 py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white transition-all shadow-2xl shadow-accent/20 flex items-center italic">
                      <Plus className="w-4 h-4 mr-3" />
                      Add Empty Node
                    </button>
                  </div>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
                  {(formData.gallery || []).map((item: LandingMedia, idx: number) => (
                    <div key={item.id} className="relative group aspect-square bg-white/5 rounded-[2.5rem] border border-white/10 overflow-hidden shadow-2xl hover:border-accent/40 transition-all backdrop-blur-3xl p-4">
                       <div className="absolute top-4 left-6 z-10 text-[9px] font-black text-white/20 uppercase tracking-widest italic group-hover:text-accent transition-colors">NODE_0{idx + 1}</div>
                       {item.url ? (
                         <div className="w-full h-full rounded-[2rem] overflow-hidden relative">
                           <img src={item.url} alt="Gallery" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" referrerPolicy="no-referrer" />
                           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm flex items-center justify-center space-x-4">
                              <button type="button" onClick={() => removeGalleryMedia(idx, 'gallery')} className="p-4 bg-red-500 text-white rounded-2xl hover:scale-110 active:scale-90 transition-all shadow-2xl shadow-red-500/30">
                                <Trash2 className="w-6 h-6" />
                              </button>
                              <label className="p-4 bg-accent text-primary rounded-2xl hover:scale-110 active:scale-90 transition-all shadow-2xl shadow-accent/30 cursor-pointer">
                                <Upload className="w-6 h-6" />
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  className="hidden" 
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const reader = new FileReader();
                                    reader.onload = (ev) => updateGalleryMedia(idx, 'url', ev.target?.result as string, 'gallery');
                                    reader.readAsDataURL(file);
                                  }}
                                />
                              </label>
                           </div>
                         </div>
                       ) : (
                         <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-4">
                           <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 group-hover:bg-accent/10 transition-colors">
                              <ImageIcon className="w-8 h-8 text-white/10 group-hover:text-accent transition-colors" />
                           </div>
                           <input 
                             placeholder="Asset Coordinate URL" 
                             value={item.url} 
                             onChange={(e) => updateGalleryMedia(idx, 'url', e.target.value, 'gallery')}
                             className="w-full text-[9px] bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none text-center text-white/40 font-mono focus:border-accent transition-all"
                           />
                           <button type="button" onClick={() => removeGalleryMedia(idx, 'gallery')} className="text-[10px] font-black text-red-500/40 hover:text-red-500 transition-colors uppercase tracking-widest italic">Purge Slot</button>
                         </div>
                       )}
                    </div>
                  ))}
                  {(formData.gallery || []).length === 0 && (
                    <div className="col-span-full py-32 border-2 border-dashed border-white/5 rounded-[4rem] flex flex-col items-center justify-center text-white/10 bg-white/[0.02] backdrop-blur-xl">
                       <Layers className="w-16 h-16 mb-6 opacity-20 animate-pulse" />
                       <span className="text-sm font-black uppercase tracking-[0.5em] italic">No visual archives deployed in core</span>
                    </div>
                  )}
               </div>
            </div>

            {/* Additional Videos */}
            <div className="space-y-10">
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4">
                  <div>
                    <h4 className="text-3xl font-display font-black text-white uppercase italic tracking-tighter">Supplementary Intelligence</h4>
                    <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.4em] mt-2 italic flex items-center">
                       <MonitorPlay className="w-3.5 h-3.5 mr-3 text-accent" />
                       Extended Stream Protocols
                    </p>
                  </div>
                  <button type="button" onClick={() => addGalleryMedia('youtube', 'additionalVideos')} className="bg-white/5 border border-white/10 text-white/60 hover:text-white px-10 py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/10 transition-all italic border-dashed">
                    Map New Resource Node
                  </button>
               </div>

               <div className="grid grid-cols-1 gap-8">
                  {(formData.additionalVideos || []).map((item: LandingMedia, idx: number) => (
                    <div key={item.id} className="p-8 bg-white/5 rounded-[3rem] border border-white/10 group backdrop-blur-3xl hover:bg-white/[0.08] transition-all flex flex-col md:flex-row items-center gap-10 shadow-2xl relative overflow-hidden">
                       <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                         <div className="text-[6rem] font-black italic tracking-tighter text-white select-none">V_0{idx + 1}</div>
                       </div>
                       
                       <div className="w-24 h-24 bg-black/40 rounded-3xl flex items-center justify-center text-accent shadow-inner border border-white/10 flex-shrink-0 relative z-10">
                          {item.type === 'image' ? <ImageIcon className="w-10 h-10" /> : <MonitorPlay className="w-10 h-10 shadow-[0_0_20px_rgba(234,179,8,0.2)]" />}
                       </div>
                       
                       <div className="flex-grow grid grid-cols-1 md:grid-cols-12 gap-8 relative z-10 w-full">
                          <div className="md:col-span-3 space-y-3">
                             <label className="text-[9px] font-black text-white/20 uppercase tracking-widest px-2 italic">Format</label>
                             <select 
                               value={item.type} 
                               onChange={(e) => updateGalleryMedia(idx, 'type', e.target.value, 'additionalVideos')}
                               className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-[10px] font-black text-white uppercase tracking-widest outline-none shadow-inner cursor-pointer focus:border-accent transition-all"
                             >
                               <option value="image" className="bg-neutral-900">STATIC_FRAME</option>
                               <option value="video" className="bg-neutral-900">LIVE_STREAM</option>
                               <option value="youtube" className="bg-neutral-900">YOUTUBE_HUB</option>
                             </select>
                          </div>
                          <div className="md:col-span-9 space-y-3">
                             <label className="text-[9px] font-black text-white/20 uppercase tracking-widest px-2 italic">Target Protocol Endpoint</label>
                             <div className="relative group/input">
                               <LinkIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-hover/input:text-accent transition-colors" />
                               <input 
                                  placeholder="Provide secure intelligence link..." 
                                  value={item.url} 
                                  onChange={(e) => updateGalleryMedia(idx, 'url', e.target.value, 'additionalVideos')}
                                  className="w-full bg-black/40 border border-white/10 rounded-2xl pl-16 pr-8 py-4 text-xs font-mono text-white/60 focus:text-accent focus:border-accent outline-none shadow-inner transition-all"
                               />
                             </div>
                          </div>
                       </div>
                       
                       <button type="button" onClick={() => removeGalleryMedia(idx, 'additionalVideos')} className="p-6 text-white/10 hover:text-red-500 hover:bg-red-500/10 rounded-2xl transition-all relative z-10 active:scale-90 shadow-sm">
                         <Trash2 className="w-8 h-8" />
                       </button>
                    </div>
                  ))}
                  {(formData.additionalVideos || []).length === 0 && (
                    <div className="py-24 border-2 border-dashed border-white/5 rounded-[3.5rem] text-center text-white/10 bg-white/[0.02] backdrop-blur-xl">
                       <MonitorPlay className="w-12 h-12 mx-auto mb-6 opacity-20 animate-pulse text-accent" />
                       <span className="text-[11px] font-black uppercase tracking-[0.4em] italic">No supplementary stream nodes configured</span>
                    </div>
                  )}
               </div>
            </div>
          </motion.div>
        )}

        {activeFormTab === 'curriculum' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-12"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4 mb-8">
               <div>
                 <h4 className="text-3xl font-display font-black text-white uppercase italic tracking-tighter">Knowledge Architecture</h4>
                 <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.4em] mt-2 italic flex items-center">
                    <Layers className="w-3.5 h-3.5 mr-3 text-accent" />
                    Hierarchical Competency Mapping
                 </p>
               </div>
               <button type="button" onClick={addLesson} className="bg-accent text-primary px-10 py-5 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white transition-all shadow-2xl shadow-accent/20 flex items-center italic">
                 <Plus className="w-4 h-4 mr-3" />
                 Initialize Lesson Node
               </button>
            </div>

            <div className="space-y-10">
              {(formData.lessons || []).map((lesson: any, index: number) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={index} 
                  className="premium-card p-10 md:p-14 relative overflow-hidden group shadow-[0_30px_100px_rgba(0,0,0,0.5)] border border-white/10"
                >
                  <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
                    <div className="text-[12rem] font-black italic tracking-tighter text-white leading-none">{index + 1}</div>
                  </div>
                  
                  <div className="flex items-center justify-between mb-12 relative z-10">
                    <div className="flex items-center space-x-6">
                       <div className="w-16 h-16 bg-accent text-primary rounded-2xl flex items-center justify-center font-black text-2xl italic tracking-tighter shadow-[0_0_30px_rgba(234,179,8,0.3)]">
                        {index + 1}
                       </div>
                       <div>
                         <h5 className="text-[10px] font-black text-accent uppercase tracking-[0.4em] italic mb-1">Lesson Capability Hub</h5>
                         <div className="flex items-center space-x-3">
                           <span className="w-2 h-2 rounded-full bg-accent animate-pulse"></span>
                           <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">Active Intelligence Node</span>
                         </div>
                       </div>
                    </div>
                    <button type="button" onClick={() => removeLesson(index)} className="p-4 text-white/5 hover:text-red-500 hover:bg-red-500/10 rounded-2xl transition-all active:scale-90 shadow-sm">
                      <Trash2 className="w-7 h-7" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
                    <div className="space-y-4">
                      <label className="text-[9px] font-black text-white/20 uppercase tracking-[0.4em] italic px-4">Tactical Title</label>
                      <input required value={lesson.title} onChange={e => updateLesson(index, 'title', e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-2xl px-8 py-5 text-lg font-black text-white focus:border-accent outline-none shadow-inner backdrop-blur-md transition-all placeholder:text-white/5" placeholder="e.g. Fundamental Market Dynamics" />
                    </div>
                    <div className="space-y-4">
                      <label className="text-[9px] font-black text-white/20 uppercase tracking-[0.4em] italic px-4">Video Extraction Protocol (URL)</label>
                      <div className="relative">
                        <LinkIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                        <input value={lesson.videoUrl || ''} onChange={e => updateLesson(index, 'videoUrl', e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-2xl pl-16 pr-8 py-5 text-sm font-mono text-white/60 focus:text-accent focus:border-accent outline-none shadow-inner backdrop-blur-md transition-all" placeholder="YouTube/Vimeo Source..." />
                      </div>
                    </div>
                    <div className="md:col-span-2 space-y-4">
                      <label className="text-[9px] font-black text-white/20 uppercase tracking-[0.4em] italic px-4">Intel Briefcase (Content)</label>
                      <textarea required value={lesson.content} onChange={e => updateLesson(index, 'content', e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-[2.5rem] px-8 py-8 h-80 resize-none font-medium text-white/60 leading-relaxed focus:border-accent outline-none shadow-inner transition-all font-body text-base" placeholder="Synthesize the core intelligence to be conveyed in this session..." />
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {(formData.lessons || []).length === 0 && (
                <div className="py-40 border-2 border-dashed border-white/5 rounded-[4rem] flex flex-col items-center justify-center text-white/10 bg-white/[0.02] backdrop-blur-xl group hover:border-accent/20 transition-all">
                  <div className="w-24 h-24 bg-white/5 rounded-[2rem] flex items-center justify-center border border-white/10 mb-8 group-hover:scale-110 transition-transform">
                    <Layers className="w-12 h-12 opacity-20 group-hover:text-accent" />
                  </div>
                  <span className="text-sm font-black uppercase tracking-[0.6em] italic text-center max-w-sm px-10">No intelligence paths have been mapped in this curriculum</span>
                </div>
              )}
            </div>
          </motion.div>
        )}

        <div className="pt-16 flex flex-col md:flex-row items-center justify-between gap-10 border-t border-white/5 mt-20 relative">
          <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent"></div>
          <div className="hidden md:block">
             <div className="flex items-center space-x-4 opacity-30">
               <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center italic font-black text-[10px]">CF</div>
               <div>
                  <div className="text-[9px] font-black uppercase tracking-[0.3em] text-white">System Protocol 4.0</div>
                  <div className="text-[8px] font-bold text-white/40 uppercase tracking-widest">Awaiting Command Execution</div>
               </div>
             </div>
          </div>
          
          <div className="flex space-x-6 w-full md:w-auto">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="flex-1 md:flex-none border border-white/10 px-12 py-5 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.3em] text-white/40 hover:text-white hover:bg-white/5 transition-all italic hover:border-white/30"
            >
              Abort Mission
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 md:flex-none bg-accent text-primary px-20 py-5 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white transition-all shadow-[0_0_50px_rgba(234,179,8,0.2)] disabled:opacity-50 relative overflow-hidden group italic"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
              <span className="relative z-10 flex items-center justify-center">
                {isSaving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin mr-3"></div>
                    Executing...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-3" />
                    {initialData ? 'Update Intelligence Path' : 'Finalize Deployment'}
                  </>
                )}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function LandingSectionForm({ initialData, onSave, isSaving }: { initialData: any, onSave: (data: any) => void, isSaving: boolean }) {
  const [formData, setFormData] = useState(initialData || {
    type: 'hero',
    isVisible: true,
    title: '',
    subtitle: '',
    description: '',
    buttons: [],
    media: [],
    animationStyle: 'fade'
  });

  const addMedia = () => {
    const newMedia: LandingMedia = { id: Date.now().toString(), type: 'image', url: '' };
    setFormData({ ...formData, media: [...(formData.media || []), newMedia] });
  };

  const [isProcessing, setIsProcessing] = useState(false);

  const addBulkMedia = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const newMediaItems: LandingMedia[] = [];

      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        
        // If file is already small enough, use original to keep 100% quality
        if (file.size < 800000) {
          const original = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = (event) => resolve(event.target?.result as string);
            reader.readAsDataURL(file);
          });
          newMediaItems.push({ id: (Date.now() + Math.random()).toString(), type: 'image', url: original });
          continue;
        }

        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => resolve(event.target?.result as string);
          reader.readAsDataURL(file);
        });

        const highQuality = await new Promise<string>((resolve) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            const MAX_WIDTH = 1920; 
            const MAX_HEIGHT = 1920;

            if (width > height) {
              if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
            } else {
              if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);

            let result = canvas.toDataURL('image/jpeg', 0.95);
            const sizeInBytes = Math.round((result.length * 3) / 4);
            // Only if still too large for Firestore (1MB limit), drop quality
            if (sizeInBytes > 950000) {
              result = canvas.toDataURL('image/jpeg', 0.7);
            }
            resolve(result);
          };
          img.src = dataUrl;
        });

        newMediaItems.push({ 
          id: (Date.now() + Math.random()).toString(), 
          type: 'image', 
          url: highQuality 
        });
      }

      setFormData(prev => ({ 
        ...prev, 
        media: [...(prev.media || []), ...newMediaItems] 
      }));
    } finally {
      setIsProcessing(false);
    }
  };

  const reorderMedia = (index: number, direction: 'up' | 'down') => {
    const list = [...(formData.media || [])];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= list.length) return;
    [list[index], list[newIndex]] = [list[newIndex], list[index]];
    setFormData({ ...formData, media: list });
  };

  const updateMedia = (index: number, field: string, value: string) => {
    const list = [...(formData.media || [])];
    list[index] = { ...list[index], [field]: value };
    setFormData({ ...formData, media: list });
  };

  const addButton = () => {
    const newBtn: LandingPageButton = { id: Date.now().toString(), label: '', link: '', variant: 'primary' };
    setFormData({ ...formData, buttons: [...(formData.buttons || []), newBtn] });
  };

  const updateButton = (index: number, field: string, value: string) => {
    const list = [...(formData.buttons || [])];
    list[index] = { ...list[index], [field]: value };
    setFormData({ ...formData, buttons: list });
  };

  const handleFileUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert("Please upload an image file.");
      return;
    }

    // Use original if small enough to preserve 100% quality
    if (file.size < 800000) {
      const reader = new FileReader();
      reader.onload = (event) => updateMedia(index, 'url', event.target?.result as string);
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        const MAX_WIDTH = 1920; 
        const MAX_HEIGHT = 1920;

        if (width > height) {
          if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
        } else {
          if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        // High quality (0.95)
        let result = canvas.toDataURL('image/jpeg', 0.95);
        
        // Safety check for Firestore 1MB limit
        const sizeInBytes = Math.round((result.length * 3) / 4);
        if (sizeInBytes > 950000) {
          result = canvas.toDataURL('image/jpeg', 0.7);
        }
        updateMedia(index, 'url', result);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const renderMediaItems = () => (
    <div className="space-y-8">
      <div className="flex justify-between items-center px-2">
        <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic">Intelligence Nodes (Media)</h3>
        <div className="flex items-center space-x-6">
           {isProcessing && (
             <div className="flex items-center space-x-3 text-[10px] font-black text-accent animate-pulse">
               <div className="w-1.5 h-1.5 bg-accent rounded-full"></div>
               <span className="tracking-widest">INGESTING ASSETS...</span>
             </div>
           )}
           <label className="text-[10px] font-black text-accent uppercase tracking-widest hover:text-white cursor-pointer flex items-center transition-colors">
             <Upload className="w-3.5 h-3.5 mr-2" />
             BULK INGEST
             <input type="file" multiple accept="image/*" className="hidden" onChange={addBulkMedia} />
           </label>
           <button type="button" onClick={addMedia} className="text-[10px] font-black text-accent uppercase tracking-widest hover:text-white transition-colors flex items-center">
             <Plus className="w-3.5 h-3.5 mr-2" />
             ADD NODE
           </button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {(formData.media || []).map((m: any, i: number) => {
          const isDrive = m.url.includes('drive.google.com') || m.url.includes('docs.google.com');
          const fileId = m.url.match(/\/d\/([^/?\s]+)/)?.[1] || m.url.match(/id=([^&?]+)/)?.[1];
          const isBase64 = m.url.startsWith('data:image');
          
          let previewUrl = m.url;
          if (isDrive && fileId) {
            previewUrl = `https://drive.google.com/uc?id=${fileId}`;
          }

          return (
            <div key={m.id} className="p-8 bg-neutral-900/50 rounded-[2.5rem] border border-white/10 flex flex-col space-y-6 backdrop-blur-2xl relative group overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                <div className="text-6xl font-black italic tracking-tighter text-white">#{i + 1}</div>
              </div>
              
              <div className="flex items-center space-x-6 relative z-10">
                <div className="w-40 h-40 bg-black/60 border border-white/10 rounded-3xl flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner relative group/img cursor-pointer">
                   {m.type === 'image' && previewUrl ? (
                      <>
                        <img 
                          src={previewUrl} 
                          alt="Preview" 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110" 
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1611974717482-982c7a6944b2?q=80&w=2670&auto=format&fit=crop';
                          }}
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-all flex items-center justify-center backdrop-blur-sm">
                          <Upload className="w-10 h-10 text-accent animate-bounce" />
                        </div>
                      </>
                   ) : (
                      <div className="flex flex-col items-center justify-center space-y-2 opacity-30">
                        <Video className="w-12 h-12 text-white" />
                        <span className="text-[8px] font-black uppercase tracking-widest">No Stream Source</span>
                      </div>
                   )}
                   <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={(e) => handleFileUpload(i, e)} />
                </div>
                <div className="flex-grow space-y-5">
                   <div className="space-y-2">
                     <label className="text-[9px] font-black text-white/20 uppercase tracking-[0.3em] px-1 italic">Asset Archetype</label>
                     <div className="flex gap-3">
                       <select 
                         value={m.type} 
                         onChange={e => updateMedia(i, 'type', e.target.value)} 
                         className="flex-1 bg-black/40 text-[10px] p-4 rounded-xl border border-white/10 font-black text-white uppercase tracking-widest outline-none focus:border-accent transition-all cursor-pointer"
                       >
                          <option value="image">STATIC_ASSET</option>
                          <option value="video">VIDEO_STREAM</option>
                       </select>
                     </div>
                   </div>
                   <div className="space-y-2">
                     <label className="text-[9px] font-black text-white/20 uppercase tracking-[0.3em] px-1 italic">Protocol Link (URL)</label>
                     <div className="relative group/input">
                       <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-hover/input:text-accent transition-colors" />
                       <input 
                         value={m.url} 
                         onChange={e => updateMedia(i, 'url', e.target.value)} 
                         className="w-full bg-black/40 text-[10px] pl-12 pr-4 py-4 rounded-xl border border-white/10 font-mono text-white/60 focus:text-accent focus:border-accent outline-none shadow-inner transition-all" 
                         placeholder={m.type === 'image' ? "https://..." : "YouTube/Direct Stream..."} 
                       />
                     </div>
                   </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/5 relative z-10">
                 <div className="flex space-x-3">
                    <button type="button" onClick={() => reorderMedia(i, 'up')} disabled={i === 0} className="p-3 bg-white/5 border border-white/10 text-white/30 hover:text-accent hover:border-accent hover:bg-accent/10 rounded-xl disabled:opacity-20 transition-all active:scale-90">
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => reorderMedia(i, 'down')} disabled={i === (formData.media || []).length - 1} className="p-3 bg-white/5 border border-white/10 text-white/30 hover:text-accent hover:border-accent hover:bg-accent/10 rounded-xl disabled:opacity-20 transition-all active:scale-90">
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        const list = [...formData.media];
                        list.splice(i, 1);
                        setFormData({ ...formData, media: list });
                      }}
                      className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all active:scale-90"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                 </div>
                 
                 <div className="flex items-center space-x-4">
                    {isDrive && (
                      <div className="flex items-center space-x-3 text-[8px] font-black text-blue-400 bg-blue-500/5 px-4 py-2 rounded-full border border-blue-500/20 uppercase tracking-[0.2em] italic">
                        <LinkIcon className="w-3 h-3" />
                        <span>CLOUD_SYNC</span>
                      </div>
                    )}
                    {isBase64 && (
                      <div className="flex items-center space-x-3 text-[8px] font-black text-emerald-400 bg-emerald-500/5 px-4 py-2 rounded-full border border-emerald-500/20 uppercase tracking-[0.2em] italic">
                        <Check className="w-3 h-3" />
                        <span>LOCAL_INJECT</span>
                      </div>
                    )}
                 </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-12">
      <div className="grid grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic px-2">Segment Classification</label>
          <select 
            value={formData.type} 
            onChange={e => setFormData({ ...formData, type: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-black text-white focus:border-accent outline-none backdrop-blur-xl transition-all"
          >
            <option value="hero" className="bg-neutral-900">Primary Hero Segment</option>
            <option value="features" className="bg-neutral-900">Intelligence Modules (Features)</option>
            <option value="courses" className="bg-neutral-900">Educational Curriculum</option>
            <option value="testimonials" className="bg-neutral-900">Validation Proofs (Testimonials)</option>
            <option value="cta" className="bg-neutral-900">Tactical Banner (CTA)</option>
            <option value="stats" className="bg-neutral-900">Performance Metrics (Stats)</option>
            <option value="custom" className="bg-neutral-900">Custom Intelligence Node</option>
          </select>
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic px-2">Motion Archetype</label>
          <select 
            value={formData.animationStyle} 
            onChange={e => setFormData({ ...formData, animationStyle: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-[11px] font-black text-white focus:border-accent outline-none backdrop-blur-xl uppercase tracking-widest"
          >
            <option value="slider" className="bg-neutral-900">Cyclical Slider</option>
            <option value="fade" className="bg-neutral-900">Ethereal Fade</option>
            <option value="auto-scroll" className="bg-neutral-900">Persistent Scroll</option>
            <option value="manual" className="bg-neutral-900">User Command Only</option>
          </select>
        </div>
        {(formData.type === 'hero' || formData.type === 'cta') && (
          <div className="col-span-2 space-y-5">
            <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic px-2 block">Structural Configuration (Layout)</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { id: 'side-by-side', label: 'Tactical Split' },
                { id: 'split-reversed', label: 'Inverted Matrix' },
                { id: 'centered', label: 'Core Focus' },
                { id: 'fullscreen-bg', label: 'Deep Immersion' }
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, layout: opt.id as any })}
                  className={`p-6 rounded-3xl border flex flex-col items-center justify-center text-center transition-all backdrop-blur-xl group ${
                    (formData.layout || 'side-by-side') === opt.id 
                    ? 'border-accent bg-accent/10 ring-2 ring-accent/50 text-white shadow-[0_0_30px_rgba(255,215,0,0.1)]' 
                    : 'border-white/10 bg-white/5 text-white/20 hover:border-white/20 hover:bg-white/10'
                  }`}
                >
                  <div className={`w-full aspect-video rounded-xl border border-white/5 mb-4 relative overflow-hidden bg-black/40 ${
                    opt.id === 'side-by-side' ? '' : 
                    opt.id === 'split-reversed' ? '' :
                    opt.id === 'centered' ? '' : 'bg-accent/5'
                  }`}>
                    {opt.id === 'side-by-side' && (
                      <div className="flex h-full">
                        <div className="w-1/2 p-2 flex flex-col justify-center space-y-1"><div className="w-full h-1 bg-white/20 rounded-full"/><div className="w-2/3 h-1 bg-white/20 rounded-full"/></div>
                        <div className="w-1/2 bg-white/10 border-l border-white/5"/>
                      </div>
                    )}
                    {opt.id === 'split-reversed' && (
                      <div className="flex flex-row-reverse h-full">
                        <div className="w-1/2 p-2 flex flex-col justify-center space-y-1"><div className="w-full h-1 bg-white/20 rounded-full"/><div className="w-2/3 h-1 bg-white/20 rounded-full"/></div>
                        <div className="w-1/2 bg-white/10 border-r border-white/5"/>
                      </div>
                    )}
                    {opt.id === 'centered' && (
                      <div className="flex flex-col h-full items-center justify-center p-2 space-y-2">
                        <div className="w-1/2 h-1 bg-white/20 rounded-full"/>
                        <div className="w-2/3 h-2 bg-white/30 rounded-full"/>
                      </div>
                    )}
                    {opt.id === 'fullscreen-bg' && (
                      <div className="flex h-full items-center justify-center bg-accent/20">
                        <div className="w-1/2 h-1 bg-white/40 rounded-full"/>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] italic group-hover:text-white/60 transition-colors">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-10 bg-neutral-900/50 p-12 rounded-[3.5rem] border border-white/10 backdrop-blur-3xl shadow-2xl overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
          <Layers className="w-64 h-64 text-white" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
          <div className="space-y-4">
            <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] italic px-6 block text-left">Primary Tactical Heading</label>
            <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-3xl px-10 py-6 text-xl font-black text-white focus:border-accent outline-none transition-all placeholder:text-white/5 shadow-inner backdrop-blur-xl" placeholder="CORE HEADLINE..." />
          </div>
          <div className="space-y-4">
            <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] italic px-6 block text-left">Cognitive Context Sub-text</label>
            <input value={formData.subtitle} onChange={e => setFormData({ ...formData, subtitle: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-3xl px-10 py-6 text-base font-bold text-white/60 focus:border-accent outline-none transition-all placeholder:text-white/5 shadow-inner backdrop-blur-xl" placeholder="SUPPORTING NARRATIVE..." />
          </div>
        </div>
        <div className="space-y-4 relative z-10">
          <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] italic px-6 block">Operational Flow / Narrative Core</label>
          <textarea 
            value={formData.description} 
            onChange={e => setFormData({ ...formData, description: e.target.value })} 
            className="w-full bg-black/40 border border-white/10 rounded-[3rem] px-10 py-10 h-56 resize-none focus:border-accent outline-none text-lg text-white/50 leading-relaxed font-body shadow-inner backdrop-blur-xl" 
            placeholder={formData.type === 'stats' ? "Format: 2000+ Personnel | 50+ Mentors | 0.82 Precision" : "Enter tactical content here..."}
          />
          {formData.type === 'stats' && (
            <div className="flex items-center space-x-3 mt-4 px-6 opacity-30">
               <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse"></div>
               <p className="text-[9px] text-white font-black uppercase tracking-[0.4em] italic">
                 PROTOCOL: SEPARATE METRICS USING "|" OR ";". FORMAT: [VALUE] [UNIT]
               </p>
            </div>
          )}
        </div>
      </div>

      {/* Media Management */}
      {['hero', 'features', 'cta', 'custom'].includes(formData.type) && renderMediaItems()}

      {/* Buttons Management */}
      {['hero', 'cta', 'features', 'custom'].includes(formData.type) && (
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic flex items-center">
              <LinkIcon className="w-3.5 h-3.5 mr-2" />
              Strategic Call to Action Buttons
            </h4>
            <button type="button" onClick={addButton} className="text-[10px] font-black text-accent uppercase tracking-widest hover:text-white transition-colors">+ Add Button</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {(formData.buttons || []).map((b: any, i: number) => (
              <div key={b.id} className="p-10 bg-neutral-900/50 rounded-[3rem] border border-white/10 flex flex-col space-y-8 backdrop-blur-2xl relative group overflow-hidden shadow-2xl">
                 <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
                    <LinkIcon className="w-32 h-32 text-white italic" />
                 </div>
                 
                 <div className="grid grid-cols-1 gap-8 relative z-10">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] italic px-4">Tactical Label</label>
                      <input 
                        value={b.label} 
                        onChange={e => updateButton(i, 'label', e.target.value)} 
                        className="w-full bg-black/40 p-5 rounded-2xl border border-white/10 text-[11px] font-black text-white focus:border-accent outline-none shadow-inner transition-all placeholder:text-white/5" 
                        placeholder="e.g. JOIN PROTOCOL..." 
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] italic px-4">Redirect Endpoint (URL)</label>
                      <div className="relative group/input">
                        <LinkIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-hover/input:text-accent transition-colors" />
                        <input 
                          value={b.link} 
                          onChange={e => updateButton(i, 'link', e.target.value)} 
                          className="w-full bg-black/40 pl-16 pr-8 py-5 rounded-2xl border border-white/10 text-[11px] font-mono text-white/60 focus:text-accent focus:border-accent outline-none shadow-inner transition-all" 
                          placeholder="https://..." 
                        />
                      </div>
                    </div>
                 </div>

                 <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-white/5 relative z-10">
                    <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/10 w-full sm:w-auto">
                       <button 
                         type="button" 
                         onClick={() => updateButton(i, 'variant', 'primary')} 
                         className={`flex-1 sm:flex-none px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all italic ${
                           b.variant === 'primary' 
                           ? 'bg-accent text-primary shadow-[0_0_20px_rgba(234,179,8,0.3)]' 
                           : 'text-white/30 hover:text-white/60'
                         }`}
                       >
                         Primary
                       </button>
                       <button 
                         type="button" 
                         onClick={() => updateButton(i, 'variant', 'outline')} 
                         className={`flex-1 sm:flex-none px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all italic ${
                           b.variant === 'outline' 
                           ? 'bg-white/10 text-white shadow-[0_0_20px_rgba(255,255,255,0.05)]' 
                           : 'text-white/30 hover:text-white/60'
                         }`}
                       >
                         Outline
                       </button>
                    </div>
                    
                    <button 
                      type="button" 
                      onClick={() => {
                        const list = [...formData.buttons];
                        list.splice(i, 1);
                        setFormData({ ...formData, buttons: list });
                      }}
                      className="w-full sm:w-auto px-8 py-4 bg-red-500/10 text-red-500 border border-red-500/20 rounded-2xl hover:bg-red-500 hover:text-white font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 italic"
                    >
                      Delete Button
                    </button>
                 </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <button 
        type="submit" 
        disabled={isSaving}
        className={`w-full py-7 rounded-3xl font-black uppercase tracking-[0.4em] text-[11px] shadow-2xl transition-all flex items-center justify-center space-x-4 italic shadow-accent/20 ${
          isSaving 
          ? 'bg-white/10 text-white/20 cursor-not-allowed border border-white/5' 
          : 'bg-accent text-primary hover:bg-white transition-all shadow-accent/20'
        }`}
      >
        {isSaving ? (
          <>
            <div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            <span>Synchronizing Intelligence...</span>
          </>
        ) : (
          <span>Deploy Section Pulse</span>
        )}
      </button>
    </form>
  );
}

function TestimonialForm({ initialData, onSave, isSaving }: { initialData: any, onSave: (data: any) => void, isSaving: boolean }) {
  const [formData, setFormData] = useState(initialData || {
    name: '', review: '', rating: 5, location: ''
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-4">
          <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] italic px-6 block">Intelligence Source (Name)</label>
          <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-3xl px-10 py-6 text-xl font-black text-white focus:border-accent outline-none shadow-inner transition-all placeholder:text-white/5" placeholder="OPERATOR NAME..." />
        </div>
        <div className="space-y-4">
          <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] italic px-6 block text-left">Sector Origin (Location)</label>
          <input required value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-3xl px-10 py-6 text-base font-bold text-white/60 focus:border-accent outline-none shadow-inner transition-all placeholder:text-white/5" placeholder="e.g. Bangalore Sector" />
        </div>
      </div>
      <div className="space-y-4">
        <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] italic px-6 block">Validation Level (Rating 1-5)</label>
        <div className="flex items-center space-x-4 bg-black/40 p-10 rounded-3xl border border-white/10 shadow-inner backdrop-blur-xl">
           {[1, 2, 3, 4, 5].map(star => (
             <button
               key={star}
               type="button"
               onClick={() => setFormData({ ...formData, rating: star })}
               className={`w-16 h-16 rounded-[2rem] flex items-center justify-center transition-all relative group/star active:scale-90 ${
                 formData.rating >= star 
                 ? 'bg-accent text-primary shadow-[0_0_30px_rgba(234,179,8,0.4)]' 
                 : 'bg-white/5 text-white/10 hover:bg-white/10'
               }`}
             >
               <Star className={`w-8 h-8 ${formData.rating >= star ? 'fill-current' : ''}`} />
               {formData.rating === star && (
                 <div className="absolute inset-0 rounded-[2rem] animate-ping bg-accent opacity-20 pointer-events-none"></div>
               )}
             </button>
           ))}
        </div>
      </div>
      <div className="space-y-4">
        <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] italic px-6 block">Intelligence Feedback (Review)</label>
        <textarea required value={formData.review} onChange={e => setFormData({ ...formData, review: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-[3rem] px-10 py-10 h-64 resize-none focus:border-accent outline-none text-white/60 leading-relaxed font-body italic text-lg shadow-inner" placeholder="Share the tactical results..." />
      </div>
      <button 
        type="submit" 
        disabled={isSaving}
        className={`w-full mt-10 py-8 rounded-[2.5rem] font-black uppercase tracking-[0.4em] text-[11px] shadow-2xl transition-all flex items-center justify-center space-x-6 italic shadow-accent/20 ${
          isSaving 
          ? 'bg-white/10 text-white/20 cursor-not-allowed border border-white/5' 
          : 'bg-accent text-primary hover:bg-white transition-all shadow-accent/20'
        }`}
      >
        {isSaving ? (
          <>
            <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            <span>Encoding Intelligence...</span>
          </>
        ) : (
          <span>Deploy Validation Proof</span>
        )}
      </button>
    </form>
  );
}

function AdvertisementForm({ initialData, onSave, isSaving }: { initialData: any, onSave: (data: any) => void, isSaving: boolean }) {
  const [formData, setFormData] = useState(initialData || {
    type: 'banner',
    url: '',
    redirectLink: '',
    placement: 'top',
    isVisible: true,
    order: 0
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert("Please upload an image file.");
      return;
    }

    // Direct use if small enough
    if (file.size < 800000) {
      const reader = new FileReader();
      reader.onload = (event) => setFormData({ ...formData, url: event.target?.result as string });
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const MAX_WIDTH = 1920;
        const MAX_HEIGHT = 1920;

        if (width > height) {
          if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
        } else {
          if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        let result = canvas.toDataURL('image/jpeg', 0.95);
        if (Math.round((result.length * 3) / 4) > 950000) {
          result = canvas.toDataURL('image/jpeg', 0.7);
        }
        setFormData({ ...formData, url: result });
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic px-2">Campaign Class</label>
          <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-black text-white focus:border-accent outline-none backdrop-blur-xl transition-all">
            <option value="banner" className="bg-neutral-900">STATIC BRAND ASSET</option>
            <option value="video" className="bg-neutral-900">DYNAMIC VIDEO STREAM</option>
          </select>
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic px-2">Strategic Placement</label>
          <select value={formData.placement} onChange={e => setFormData({ ...formData, placement: e.target.value as any })} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-black text-white focus:border-accent outline-none backdrop-blur-xl">
            <option value="top" className="bg-neutral-900">Tactical Top Bar</option>
            <option value="sidebar" className="bg-neutral-900">Peripheral Sidebar</option>
            <option value="inline" className="bg-neutral-900">Embedded (Articles)</option>
            <option value="popup" className="bg-neutral-900">Direct Modal Inbound</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic px-2 block text-center">Visual Intelligence Source</label>
        <div className="flex items-center space-x-6">
           {formData.type === 'banner' && (
             <label className="w-32 h-32 bg-white/5 rounded-[2rem] flex items-center justify-center cursor-pointer hover:bg-white/10 transition-all border border-white/10 overflow-hidden relative group shrink-0 shadow-2xl backdrop-blur-xl">
               {formData.url ? (
                 <>
                   <img src={formData.url.includes('drive.google.com') ? `https://drive.google.com/uc?id=${formData.url.match(/\/d\/([^/?\s]+)/)?.[1] || formData.url.match(/id=([^&?]+)/)?.[1]}` : formData.url} alt="Preview" className="w-full h-full object-cover transition-transform group-hover:scale-110" referrerPolicy="no-referrer" />
                   <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all backdrop-blur-sm">
                     <Upload className="w-8 h-8 text-accent animate-pulse" />
                   </div>
                 </>
               ) : (
                 <div className="flex flex-col items-center space-y-2 opacity-20 group-hover:opacity-100 group-hover:text-accent transition-all">
                    <Upload className="w-8 h-8" />
                    <span className="text-[8px] font-black uppercase tracking-widest">INGEST</span>
                 </div>
               )}
               <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
             </label>
           )}
           <div className="flex-grow space-y-4">
             <div className="relative">
                <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                <input 
                  value={formData.url} 
                  onChange={e => setFormData({ ...formData, url: e.target.value })} 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-xs font-mono text-white/40 focus:text-accent outline-none focus:border-accent transition-all" 
                  placeholder="Direct Coordinate (URL)..." 
                />
             </div>
             <div className="relative">
                <MonitorPlay className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                <input 
                  value={formData.redirectLink} 
                  onChange={e => setFormData({ ...formData, redirectLink: e.target.value })} 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-xs font-mono text-white/40 focus:text-accent outline-none focus:border-accent transition-all" 
                  placeholder="Target Redirect Link..." 
                />
             </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="flex items-center space-x-6 bg-white/5 p-6 rounded-3xl border border-white/10 backdrop-blur-xl">
          <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic">Operational Status</label>
          <button 
            type="button" 
            onClick={() => setFormData({ ...formData, isVisible: !formData.isVisible })}
            className={`flex-grow flex items-center justify-center space-x-3 px-6 py-3 rounded-xl transition-all border ${
              formData.isVisible 
              ? 'bg-accent/10 border-accent/20 text-accent shadow-[0_0_20px_rgba(255,215,0,0.1)]' 
              : 'bg-red-500/10 border-red-500/20 text-red-500'
            }`}
          >
            <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${formData.isVisible ? 'bg-accent shadow-[0_0_10px_#ffd700]' : 'bg-red-500 shadow-[0_0_10px_#ef4444]'}`}></div>
            <span className="text-[10px] font-black uppercase tracking-widest">{formData.isVisible ? 'COMMAND ACTIVE' : 'COMMAND DISABLED'}</span>
          </button>
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] italic px-2">Deployment Sequence (Order)</label>
          <input 
            type="number" 
            value={formData.order} 
            onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) })} 
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-4 font-black text-white focus:border-accent outline-none backdrop-blur-xl" 
          />
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isSaving}
        className={`w-full py-6 rounded-3xl font-black uppercase tracking-[0.4em] text-[11px] shadow-2xl transition-all flex items-center justify-center space-x-4 italic shadow-accent/20 ${
          isSaving 
          ? 'bg-white/10 text-white/20 cursor-not-allowed border border-white/5' 
          : 'bg-accent text-primary hover:bg-white transition-all shadow-accent/20'
        }`}
      >
        {isSaving ? (
          <>
            <div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            <span>Synchronizing Intelligence...</span>
          </>
        ) : (
          <span>Deploy Advertisement Pulse</span>
        )}
      </button>
    </form>
  );
}
