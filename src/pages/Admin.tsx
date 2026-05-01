import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, LogOut, Plus, Edit2, Trash2, BookOpen, MessageSquare, Star, Mail, LayoutDashboard, X, Settings as SettingsIcon, Radio, Layout, Eye, EyeOff, ArrowUp, ArrowDown, Layers, MonitorPlay, Image as ImageIcon, Video, Link as LinkIcon, MoveVertical, Upload, Check } from 'lucide-react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS, ADMIN_PASSWORD } from '../constants';
import { Course, Testimonial, Enquiry, LandingPageSection, Advertisement, LandingPageButton, LandingMedia, AnimationStyle } from '../types';
import { auth, db } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

type Tab = 'courses' | 'testimonials' | 'enquiries' | 'landing' | 'about' | 'settings';

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('courses');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{ id: string, type: string } | null>(null);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Data states
  const [courses, setCourses] = useState<Course[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [landingSections, setLandingSections] = useState<LandingPageSection[]>([]);
  const [aboutSections, setAboutSections] = useState<LandingPageSection[]>([]);
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [liveSession, setLiveSession] = useState({ active: false, link: '', title: '' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        let isDbAdmin = false;
        try {
          // Simple admin check: either our specific hardcoded email or check the admins collection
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
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const refreshData = async () => {
    const [c, t, e, l, ab, a, live] = await Promise.all([
      storage.get<Course>(STORAGE_KEYS.COURSES),
      storage.get<Testimonial>(STORAGE_KEYS.TESTIMONIALS),
      storage.get<Enquiry>(STORAGE_KEYS.ENQUIRIES),
      storage.get<LandingPageSection>(STORAGE_KEYS.LANDING_SECTIONS),
      storage.get<LandingPageSection>(STORAGE_KEYS.ABOUT_SECTIONS),
      storage.get<Advertisement>(STORAGE_KEYS.ADS),
      storage.getSettings(STORAGE_KEYS.LIVE_SESSION)
    ]);

    setCourses(c);
    setTestimonials(t);
    setEnquiries(e);
    setLandingSections(l.sort((a, b) => a.order - b.order));
    setAboutSections(ab.sort((a, b) => a.order - b.order));
    setAds(a.sort((a, b) => a.order - b.order));
    
    if (live) setLiveSession(live as any);
  };

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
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
        const err = JSON.parse(e.message || '{}');
        alert(`Delete failed: ${err.error || 'Unknown error'}. Check if you have admin permissions.`);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || !isAdminUser) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center p-4">
        <motion.div
           initial={{ opacity: 0, scale: 0.9 }}
           animate={{ opacity: 1, scale: 1 }}
           className="w-full max-w-md bg-white rounded-3xl p-8 md:p-12 shadow-2xl text-center"
        >
          <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center mb-8 mx-auto shadow-lg">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-display font-black text-primary mb-2">
            TRADE<span className="text-whatsapp">POOL</span> Admin
          </h1>
          <p className="text-gray-500 text-sm mb-8">
            {user ? 'Access Denied: You do not have admin privileges.' : 'Please sign in to access the administrator panel.'}
          </p>
          
          <button
            onClick={user ? handleLogout : handleLogin}
            className="w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-accent transition-all shadow-md active:scale-95 flex items-center justify-center space-x-3"
          >
            {user ? (
              <>
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </>
            ) : (
              <>
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5 bg-white rounded-full p-0.5" />
                <span>Sign in with Google</span>
              </>
            )}
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-white border-r border-gray-100 flex flex-col">
        <div className="p-8 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
                <LayoutDashboard className="w-5 h-5" />
             </div>
             <span className="font-display font-black text-primary uppercase tracking-wider">Dashboard</span>
          </div>
          <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-grow p-4 space-y-2">
          {(['courses', 'testimonials', 'enquiries', 'landing', 'about', 'settings'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-full flex items-center space-x-4 px-6 py-4 rounded-2xl font-bold text-sm transition-all ${
                activeTab === tab 
                ? 'bg-primary text-white shadow-xl scale-105' 
                : 'text-gray-400 hover:bg-gray-50 hover:text-primary'
              }`}
            >
              {tab === 'courses' && <BookOpen className="w-5 h-5" />}
              {tab === 'testimonials' && <Star className="w-5 h-5" />}
              {tab === 'enquiries' && <Mail className="w-5 h-5" />}
              {tab === 'landing' && <Layers className="w-5 h-5" />}
              {tab === 'about' && <Users2 className="w-5 h-5" />}
              {tab === 'settings' && <SettingsIcon className="w-5 h-5" />}
              <span className="capitalize">{tab === 'landing' ? 'Landing Page' : tab === 'about' ? 'About Page' : tab}</span>
            </button>
          ))}
        </nav>

        <div className="p-8 bg-gray-50 text-xs text-gray-400 font-medium">
          Tradepool Academy v1.0 <br /> Last sync: {new Date().toLocaleTimeString()}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-4 md:p-12 overflow-y-auto">
        <header className="flex justify-between items-center mb-12">
           <div>
             <h2 className="text-3xl font-display font-black text-primary capitalize">
               {activeTab === 'landing' ? 'Landing Page' : activeTab === 'about' ? 'About Page' : activeTab}
             </h2>
             <p className="text-gray-500 text-sm">Manage your academy data in real-time.</p>
           </div>
           
           {activeTab !== 'enquiries' && activeTab !== 'settings' && (
             <button
               onClick={() => {
                 if (activeTab === 'landing' || activeTab === 'about') {
                   setEditingItem({ 
                     id: (activeTab === 'landing' ? 'sec-' : 'about-') + Date.now(), 
                     type: 'hero', 
                     title: '', 
                     description: '', 
                     isVisible: true, 
                     order: (activeTab === 'landing' ? landingSections : aboutSections).length 
                   });
                 } else {
                   setEditingItem(null);
                 }
                 setShowModal(true);
               }}
               className="bg-accent text-primary px-6 py-3 rounded-xl font-bold flex items-center space-x-2 hover:scale-105 transition-transform"
             >
               <Plus className="w-5 h-5" />
               <span>Add New</span>
             </button>
           )}
        </header>

        {/* Content Table */}
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          {activeTab === 'landing' && (
             <div className="p-8 space-y-8">
                <div className="flex items-center justify-between">
                   <h3 className="text-xl font-display font-black text-primary uppercase">Sections</h3>
                   <div className="text-xs text-gray-400 italic">Drag-and-drop or use arrows to refine layout</div>
                </div>

                <div className="space-y-4">
                   {landingSections.map((section, idx) => (
                      <div key={section.id} className={`flex items-center p-6 rounded-2xl border transition-all ${section.isVisible ? 'bg-white border-gray-100 shadow-sm' : 'bg-gray-50 border-gray-100 opacity-60'}`}>
                         <div className="flex flex-col space-y-2 mr-6 text-gray-300">
                            <button onClick={() => reorderSection(section.id, 'up')} disabled={idx === 0} className="hover:text-primary disabled:opacity-20"><ArrowUp className="w-4 h-4" /></button>
                            <button onClick={() => reorderSection(section.id, 'down')} disabled={idx === landingSections.length - 1} className="hover:text-primary disabled:opacity-20"><ArrowDown className="w-4 h-4" /></button>
                         </div>
                         <div className="flex-grow">
                            <div className="flex items-center space-x-3 mb-1">
                               <span className="px-2 py-0.5 rounded-md bg-accent/20 text-primary text-[10px] font-black uppercase tracking-widest">{section.type}</span>
                               <h4 className="font-bold text-primary truncate max-w-xs">{section.title || (section.type === 'stats' ? section.description : 'Untitled Section')}</h4>
                            </div>
                            <div className="text-[10px] text-gray-400 font-mono">ID: {section.id}</div>
                         </div>
                         <div className="flex items-center space-x-3">
                            <button onClick={() => toggleVisibility(section.id)} className={`p-2 rounded-lg transition-colors ${section.isVisible ? 'text-green-500 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-100'}`}>
                               {section.isVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                            </button>
                            <button onClick={() => { setEditingItem(section); setShowModal(true); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg">
                               <Edit2 className="w-5 h-5" />
                            </button>
                            <button onClick={() => setShowDeleteConfirm({ id: section.id, type: 'landing' })} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                               <Trash2 className="w-5 h-5" />
                            </button>
                         </div>
                      </div>
                   ))}
                </div>

                <div className="pt-12 border-t border-gray-100">
                   <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-display font-black text-primary uppercase">Advertisements</h3>
                      <button 
                        onClick={() => { setEditingItem({ id: 'ad-' + Date.now(), type: 'banner', url: '', redirectLink: '', placement: 'top', isVisible: true, order: 0 }); setShowModal(true); setActiveTab('landing' as any); /* wait, modal logic needs ad support */ }} 
                        className="bg-primary/5 text-primary px-4 py-2 rounded-lg text-xs font-bold hover:bg-primary/10 transition-colors"
                      >
                         Manage Ads & Banners
                      </button>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {ads.map(ad => (
                         <div key={ad.id} className="p-4 rounded-xl border border-gray-100 flex items-center space-x-4 bg-gray-50/30">
                            <div className="w-16 h-12 bg-gray-200 rounded flex items-center justify-center overflow-hidden">
                               {ad.type === 'banner' ? <ImageIcon className="w-6 h-6 text-gray-400" /> : <Video className="w-6 h-6 text-gray-400" />}
                            </div>
                            <div className="flex-grow">
                               <div className="text-xs font-bold text-primary">{ad.placement} Ad</div>
                               <div className="text-[10px] text-gray-400 truncate max-w-[150px]">{ad.redirectLink}</div>
                            </div>
                            <div className={`w-2 h-2 rounded-full ${ad.isVisible ? 'bg-green-500' : 'bg-gray-300'}`} />
                         </div>
                      ))}
                      {ads.length === 0 && <div className="col-span-2 text-center py-4 text-xs text-gray-400 italic">No advertisements configured.</div>}
                   </div>
                </div>
             </div>
          )}

          {activeTab === 'about' && (
             <div className="p-8 space-y-8">
                <div className="flex items-center justify-between">
                   <h3 className="text-xl font-display font-black text-primary uppercase">About Page Sections</h3>
                   <div className="text-xs text-gray-400 italic">Manage the sequence of your About page sections</div>
                </div>

                <div className="space-y-4">
                   {aboutSections.map((section, idx) => (
                      <div key={section.id} className={`flex items-center p-6 rounded-2xl border transition-all ${section.isVisible ? 'bg-white border-gray-100 shadow-sm' : 'bg-gray-50 border-gray-100 opacity-60'}`}>
                         <div className="flex flex-col space-y-2 mr-6 text-gray-300">
                            <button onClick={() => reorderSection(section.id, 'up', 'about')} disabled={idx === 0} className="hover:text-primary disabled:opacity-20"><ArrowUp className="w-4 h-4" /></button>
                            <button onClick={() => reorderSection(section.id, 'down', 'about')} disabled={idx === aboutSections.length - 1} className="hover:text-primary disabled:opacity-20"><ArrowDown className="w-4 h-4" /></button>
                         </div>
                         <div className="flex-grow">
                            <div className="flex items-center space-x-3 mb-1">
                               <span className="px-2 py-0.5 rounded-md bg-accent/20 text-primary text-[10px] font-black uppercase tracking-widest">{section.type}</span>
                               <h4 className="font-bold text-primary truncate max-w-xs">{section.title || (section.type === 'stats' ? section.description : 'Untitled Section')}</h4>
                            </div>
                            <div className="text-[10px] text-gray-400 font-mono">ID: {section.id}</div>
                         </div>
                         <div className="flex items-center space-x-3">
                            <button onClick={() => toggleVisibility(section.id, 'about')} className={`p-2 rounded-lg transition-colors ${section.isVisible ? 'text-green-500 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-100'}`}>
                               {section.isVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                            </button>
                            <button onClick={() => { setEditingItem(section); setShowModal(true); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg">
                               <Edit2 className="w-5 h-5" />
                            </button>
                            <button onClick={() => setShowDeleteConfirm({ id: section.id, type: 'about' })} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                               <Trash2 className="w-5 h-5" />
                            </button>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          )}

          {activeTab === 'settings' && (
            <div className="p-8 md:p-12 space-y-12">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-primary/5 p-8 rounded-3xl border border-primary/10">
                 <div className="space-y-2">
                    <h4 className="text-xl font-display font-black text-primary flex items-center">
                      <Radio className={`w-5 h-5 mr-2 ${liveSession.active ? 'text-red-500 animate-pulse' : 'text-gray-300'}`} />
                      Live Stream Control
                    </h4>
                    <p className="text-gray-500 text-sm italic">Toggle your live presence across the entire platform.</p>
                 </div>
                 <button 
                   onClick={async () => {
                     const updated = { ...liveSession, active: !liveSession.active };
                     setLiveSession(updated);
                     await storage.saveSettings(STORAGE_KEYS.LIVE_SESSION, updated);
                   }}
                   className={`px-12 py-4 rounded-xl font-black transition-all ${
                     liveSession.active 
                     ? 'bg-red-500 text-white shadow-xl shadow-red-200 scale-105' 
                     : 'bg-primary text-white hover:bg-accent hover:text-primary'
                   }`}
                 >
                   {liveSession.active ? 'STOP LIVE' : 'GO LIVE NOW'}
                 </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest italic">Broadcast Link (YouTube/Zoom/Meet)</label>
                   <input 
                     value={liveSession.link}
                     onChange={async (e) => {
                       const updated = { ...liveSession, link: e.target.value };
                       setLiveSession(updated);
                       await storage.saveSettings(STORAGE_KEYS.LIVE_SESSION, updated);
                     }}
                     className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-6 py-5 focus:border-accent outline-none font-mono text-sm" 
                     placeholder="https://..."
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest italic">Live Session Topic</label>
                   <input 
                     value={liveSession.title}
                     onChange={async (e) => {
                       const updated = { ...liveSession, title: e.target.value };
                       setLiveSession(updated);
                       await storage.saveSettings(STORAGE_KEYS.LIVE_SESSION, updated);
                     }}
                     className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-6 py-5 focus:border-accent outline-none font-bold text-primary" 
                     placeholder="e.g. Nifty 50 Live Analysis"
                   />
                </div>
              </div>

              <div className="bg-yellow-50 p-6 rounded-2xl border border-yellow-100 flex items-start space-x-4">
                 <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0 text-yellow-700">
                    <Lock className="w-5 h-5" />
                 </div>
                 <div>
                    <h5 className="font-bold text-yellow-800">Security Note</h5>
                    <p className="text-sm text-yellow-700 leading-relaxed">
                      Ensure your live stream links are protected if you only want enrolled students to join. 
                      Turning on "LIVE" will show a notification globally to all visitors.
                    </p>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest italic">Course Info</th>
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest italic text-center">Level</th>
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest italic text-center">Price</th>
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest italic text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {courses.map((course) => (
                  <tr key={course.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="font-bold text-primary">{course.title}</div>
                      <div className="text-xs text-gray-400">{course.duration} duration</div>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className="px-3 py-1 rounded-full bg-primary/5 text-primary text-[10px] font-bold uppercase tracking-widest">
                        {course.level}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-center font-bold text-primary">{course.price}</td>
                    <td className="px-8 py-6 text-right">
                       <div className="flex justify-end space-x-2">
                         <button
                           onClick={() => {
                             setEditingItem(course);
                             setShowModal(true);
                           }}
                           className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"
                         >
                           <Edit2 className="w-4 h-4" />
                         </button>
                         <button
                           onClick={() => setShowDeleteConfirm({ id: course.id, type: 'courses' })}
                           className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                         >
                           <Trash2 className="w-4 h-4" />
                         </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'testimonials' && (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest italic">Student</th>
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest italic">Review</th>
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest italic text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {testimonials.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="font-bold text-primary">{t.name}</div>
                      <div className="text-xs text-gray-400">{t.location}</div>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-sm text-gray-600 line-clamp-1 max-w-xs italic">"{t.review}"</p>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <div className="flex justify-end space-x-2">
                         <button
                           onClick={() => {
                             setEditingItem(t);
                             setShowModal(true);
                           }}
                           className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"
                         >
                           <Edit2 className="w-4 h-4" />
                         </button>
                         <button onClick={() => setShowDeleteConfirm({ id: t.id, type: 'testimonials' })} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                           <Trash2 className="w-4 h-4" />
                         </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'enquiries' && (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest italic">Sender</th>
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest italic">Message</th>
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest italic">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {enquiries.map((e) => (
                  <tr key={e.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="font-bold text-primary">{e.name}</div>
                      <div className="text-xs text-gray-400">{e.email} | {e.phone}</div>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-sm text-gray-600 max-w-md">{e.message}</p>
                    </td>
                    <td className="px-8 py-6 text-xs text-gray-400 whitespace-nowrap">
                      {new Date(e.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {/* Course/Testimonial Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-primary/80 backdrop-blur-sm"
            ></motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[2.5rem] p-10 md:p-14 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-gray-400 hover:text-primary transition-colors">
                <X className="w-8 h-8" />
              </button>
              
              <h3 className="text-3xl font-display font-black text-primary mb-8 underline decoration-accent decoration-4 underline-offset-8">
                {editingItem ? 'Edit' : 'Add'} {
                  activeTab === 'courses' ? 'Course' : 
                  activeTab === 'testimonials' ? 'Testimonial' : 
                  activeTab === 'landing' ? 'Section' : ''
                }
              </h3>
              
              {activeTab === 'courses' ? (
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
                      setShowModal(false);
                    } catch (e) {
                      console.error(e);
                      alert("Save failed");
                    } finally {
                      setIsSaving(false);
                    }
                  }}
                />
              ) : activeTab === 'testimonials' ? (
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
              className="absolute inset-0 bg-primary/80 backdrop-blur-sm"
            ></motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative bg-white p-8 md:p-12 rounded-[2rem] shadow-2xl max-w-sm w-full text-center"
            >
              <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center text-red-600 mx-auto mb-6">
                <Trash2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-display font-black text-primary mb-2">Delete Confirmation</h3>
              <p className="text-gray-500 text-sm mb-8">Are you sure you want to delete this item? This action cannot be undone.</p>
              <div className="flex space-x-4">
                <button 
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 px-6 py-4 rounded-xl font-bold bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => handleDelete(showDeleteConfirm.id, showDeleteConfirm.type)}
                  className="flex-1 px-6 py-4 rounded-xl font-bold bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-200 transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CourseForm({ initialData, onSave, isSaving }: { initialData: any, onSave: (data: any) => void, isSaving: boolean }) {
  const [formData, setFormData] = useState(initialData || {
    title: '', description: '', duration: '', level: 'Beginner', price: '', thumbnail: '', lessons: []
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

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="md:col-span-2 space-y-2">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Course Title</label>
        <input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 font-bold text-primary focus:border-accent outline-none" />
      </div>
      <div className="md:col-span-2 space-y-2">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Thumbnail URL / Upload Image (Optional)</label>
        <div className="flex items-center space-x-4">
          <label className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors border-2 border-dashed border-gray-300 overflow-hidden relative group shrink-0">
             {formData.thumbnail ? (
               <>
                 <img src={formData.thumbnail} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                 <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                   <Upload className="w-6 h-6 text-white" />
                 </div>
               </>
             ) : (
               <Upload className="w-6 h-6 text-gray-400" />
             )}
             <input 
               type="file" 
               accept="image/*" 
               className="hidden" 
               onChange={(e) => {
                 const file = e.target.files?.[0];
                 if (!file) return;
                 const reader = new FileReader();
                 reader.onload = (event) => {
                   const img = new Image();
                   img.onload = () => {
                     const canvas = document.createElement('canvas');
                     let width = img.width;
                     let height = img.height;
                     const MAX_WIDTH = 800; // Smaller for thumbnails
                     const MAX_HEIGHT = 800;
                     if (width > height) {
                       if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
                     } else {
                       if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
                     }
                     canvas.width = width;
                     canvas.height = height;
                     const ctx = canvas.getContext('2d');
                     ctx?.drawImage(img, 0, 0, width, height);
                     const compressed = canvas.toDataURL('image/jpeg', 0.6);
                     setFormData({ ...formData, thumbnail: compressed });
                   };
                   img.src = event.target?.result as string;
                 };
                 reader.readAsDataURL(file);
               }} 
             />
          </label>
          <div className="flex-grow space-y-2">
            <input 
              value={formData.thumbnail} 
              onChange={e => setFormData({ ...formData, thumbnail: e.target.value })} 
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 focus:border-accent outline-none font-mono text-xs" 
              placeholder="https://example.com/image.jpg" 
            />
            <p className="text-[10px] text-gray-400">Dimensions: 16:9 recommended. Max 500KB.</p>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Duration</label>
        <input required value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 focus:border-accent outline-none" placeholder="e.g. 4 weeks" />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Level</label>
        <select value={formData.level} onChange={e => setFormData({ ...formData, level: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 focus:border-accent outline-none font-bold text-primary">
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Price</label>
        <input required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 focus:border-accent outline-none" placeholder="e.g. Free or ₹999" />
      </div>
      <div className="md:col-span-2 space-y-2">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Description</label>
        <textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 h-32 resize-none focus:border-accent outline-none text-sm" />
      </div>

      {/* Lessons Section */}
      <div className="md:col-span-2 mt-8">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-display font-bold text-primary">Course Lessons</h4>
          <button
            type="button"
            onClick={addLesson}
            className="flex items-center space-x-2 text-xs font-bold text-accent hover:underline"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lesson</span>
          </button>
        </div>

        <div className="space-y-6">
          {(formData.lessons || []).map((lesson: any, index: number) => (
            <div key={index} className="bg-gray-50 p-6 rounded-2xl border border-gray-100 relative group">
              <button
                type="button"
                onClick={() => removeLesson(index)}
                className="absolute top-4 right-4 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Lesson Title</label>
                  <input
                    required
                    value={lesson.title}
                    onChange={(e) => updateLesson(index, 'title', e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm focus:border-accent outline-none font-bold"
                    placeholder="e.g. Introduction to Forex"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Video URL (Embed Link)</label>
                  <input
                    value={lesson.videoUrl || ''}
                    onChange={(e) => updateLesson(index, 'videoUrl', e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2 text-xs focus:border-accent outline-none font-mono"
                    placeholder="https://www.youtube.com/embed/..."
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest italic">Detailed Lesson Content (Supports Multi-line Text)</label>
                    <div className="flex items-center space-x-2">
                       <span className="text-[9px] text-gray-400 font-mono">{(lesson.content || '').length} chars</span>
                       {lesson.content && (
                         <button 
                           type="button" 
                           onClick={() => updateLesson(index, 'content', '')}
                           className="text-[9px] font-bold text-red-500 hover:underline"
                         >
                           Clear
                         </button>
                       )}
                    </div>
                  </div>
                  <div className="relative">
                    <textarea
                      value={lesson.content || ''}
                      onChange={(e) => updateLesson(index, 'content', e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm focus:border-accent outline-none h-48 resize-y leading-relaxed font-sans scrollbar-thin"
                      placeholder="Enter detailed instructions, study notes, or reading material for students to follow along with the video."
                    />
                    {lesson.content && (
                      <div className="mt-4 rounded-3xl border border-gray-200 overflow-hidden shadow-sm bg-white">
                        <div className="bg-gray-50 px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                          <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest italic">Live Student View Preview</span>
                          <div className="flex space-x-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                            <div className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                          </div>
                        </div>
                        <div className="p-8 bg-white">
                           <h5 className="text-xl font-display font-black text-primary mb-6">{lesson.title || 'Untitled Lesson'}</h5>
                           
                           <div className="pt-6 border-t border-gray-100">
                             <div className="flex items-center space-x-2 text-[9px] font-black text-accent uppercase tracking-[0.2em] mb-3 italic">
                               <BookOpen className="w-3 h-3" />
                               <span>Lesson Notes & Material</span>
                             </div>
                             <div className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto pr-2 scrollbar-thin">
                              {lesson.content}
                            </div>
                           </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <p className="text-[9px] text-gray-400 mt-1 italic">Note: Keep content concise and well-structured. It will appear below the video player.</p>
                </div>
              </div>
            </div>
          ))}

          {(formData.lessons || []).length === 0 && (
            <div className="text-center py-8 border-2 border-dashed border-gray-100 rounded-2xl text-gray-400 text-sm italic">
              No lessons added yet. Click "Add Lesson" to start building your curriculum.
            </div>
          )}
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isSaving}
        className={`md:col-span-2 mt-8 py-5 rounded-xl font-black uppercase tracking-widest shadow-xl transition-all flex items-center justify-center space-x-3 ${
          isSaving 
          ? 'bg-primary/50 text-white cursor-not-allowed' 
          : 'bg-primary text-white hover:bg-accent hover:text-primary'
        }`}
      >
        {isSaving ? (
          <>
            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            <span>Saving Curriculum...</span>
          </>
        ) : (
          <span>{initialData ? 'Update Course & Curriculum' : 'Launch New Course'}</span>
        )}
      </button>
    </form>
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xs font-black text-primary/40 uppercase tracking-[0.2em]">Media Items</h3>
        <div className="flex items-center space-x-4">
           {isProcessing && (
             <div className="flex items-center space-x-2 text-[10px] font-bold text-accent animate-pulse">
               <div className="w-2 h-2 bg-accent rounded-full animate-bounce"></div>
               <span>Processing Images...</span>
             </div>
           )}
           <label className="text-[10px] font-black text-accent uppercase tracking-widest hover:underline cursor-pointer flex items-center">
             <Upload className="w-3 h-3 mr-1" />
             Bulk Upload
             <input type="file" multiple accept="image/*" className="hidden" onChange={addBulkMedia} />
           </label>
           <button type="button" onClick={addMedia} className="text-[10px] font-black text-accent uppercase tracking-widest hover:underline">+ Add Media</button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(formData.media || []).map((m: any, i: number) => {
          const isDrive = m.url.includes('drive.google.com') || m.url.includes('docs.google.com');
          const fileId = m.url.match(/\/d\/([^/?\s]+)/)?.[1] || m.url.match(/id=([^&?]+)/)?.[1];
          const isBase64 = m.url.startsWith('data:image');
          
          let previewUrl = m.url;
          if (isDrive && fileId) {
            previewUrl = `https://drive.google.com/uc?id=${fileId}`;
          }

          return (
            <div key={m.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-white border border-gray-100 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                   {m.type === 'image' && previewUrl ? (
                      <img 
                        src={previewUrl} 
                        alt="Preview" 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1611974717482-982c7a6944b2?q=80&w=2670&auto=format&fit=crop';
                        }}
                      />
                   ) : (
                      <Video className="w-8 h-8 text-gray-300" />
                   )}
                </div>
                <div className="flex-grow space-y-2">
                   <div className="flex gap-2">
                     <select value={m.type} onChange={e => updateMedia(i, 'type', e.target.value)} className="flex-1 bg-white text-[10px] p-2 rounded-lg border border-gray-200 font-bold">
                        <option value="image">Image</option>
                        <option value="video">Video URL</option>
                     </select>
                     {m.type === 'image' && (
                       <label className="cursor-pointer flex items-center justify-center bg-accent text-primary px-3 rounded-lg hover:opacity-80 transition-opacity">
                         <Upload className="w-3 h-3 text-primary" />
                         <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(i, e)} />
                       </label>
                     )}
                   </div>
                   <input 
                     value={m.url} 
                     onChange={e => updateMedia(i, 'url', e.target.value)} 
                     className="w-full bg-white text-[10px] p-2 rounded-lg border border-gray-200 font-mono" 
                     placeholder={m.type === 'image' ? "Paste URL or Upload above..." : "Paste YouTube/Video URL..."} 
                   />
                </div>
                <button 
                  type="button" 
                  onClick={() => {
                    const list = [...formData.media];
                    list.splice(i, 1);
                    setFormData({ ...formData, media: list });
                  }}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between px-2">
                 <div className="flex space-x-1">
                    <button type="button" onClick={() => reorderMedia(i, 'up')} disabled={i === 0} className="p-1.5 hover:bg-white rounded-lg disabled:opacity-20 transition-colors">
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button type="button" onClick={() => reorderMedia(i, 'down')} disabled={i === (formData.media || []).length - 1} className="p-1.5 hover:bg-white rounded-lg disabled:opacity-20 transition-colors">
                      <ArrowDown className="w-3 h-3" />
                    </button>
                 </div>
                 <div className="text-[9px] font-bold text-gray-300 uppercase tracking-widest">Item #{i + 1}</div>
              </div>
              
              {isDrive && (
                <div className="text-[9px] text-blue-600 bg-blue-50 p-2 rounded-lg border border-blue-100 flex items-start">
                  <LinkIcon className="w-3 h-3 mr-1 mt-0.5" />
                  <span>Google Drive link detected. Ensure sharing is set to <strong>"Anyone with the link can view"</strong> for it to display.</span>
                </div>
              )}
              {isBase64 && (
                <div className="text-[9px] text-green-600 bg-green-50 p-2 rounded-lg border border-green-100 flex items-start flex-col">
                  <div className="flex items-center">
                    <Check className="w-3 h-3 mr-1" />
                    <span>Local image uploaded and optimized.</span>
                  </div>
                  <div className="mt-1 font-mono text-[8px] opacity-70">
                    Est. Size: {Math.round((m.url.length * 3) / 4 / 1024)}KB
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-8">
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Section Type</label>
          <select 
            value={formData.type} 
            onChange={e => setFormData({ ...formData, type: e.target.value })}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 font-bold text-primary focus:border-accent outline-none"
          >
            <option value="hero">Hero Section</option>
            <option value="features">Features/Why Choose Us</option>
            <option value="courses">Course List</option>
            <option value="testimonials">Testimonials</option>
            <option value="cta">Call to Action (Banner)</option>
            <option value="stats">Stats Counter</option>
            <option value="custom">Custom Text/Content</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Animation Style (Multi-Media)</label>
          <select 
            value={formData.animationStyle} 
            onChange={e => setFormData({ ...formData, animationStyle: e.target.value })}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 focus:border-accent outline-none"
          >
            <option value="slider">Slider (Carousel)</option>
            <option value="fade">Fade Transition</option>
            <option value="auto-scroll">Auto-scroll</option>
            <option value="manual">Manual Navigation</option>
          </select>
        </div>
        {(formData.type === 'hero' || formData.type === 'cta') && (
          <div className="col-span-2 space-y-3">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Layout Style</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { id: 'side-by-side', label: 'Classic (Right Media)' },
                { id: 'split-reversed', label: 'Modern (Left Media)' },
                { id: 'centered', label: 'Minimal (Centered)' },
                { id: 'fullscreen-bg', label: 'Immersive (Full BG)' }
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, layout: opt.id as any })}
                  className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center transition-all ${
                    (formData.layout || 'side-by-side') === opt.id 
                    ? 'border-accent bg-accent/5 ring-2 ring-accent text-primary' 
                    : 'border-gray-200 bg-white text-gray-400 hover:border-gray-300'
                  }`}
                >
                  <div className={`w-full aspect-video rounded border mb-2 relative overflow-hidden ${
                    opt.id === 'side-by-side' ? '' : 
                    opt.id === 'split-reversed' ? '' :
                    opt.id === 'centered' ? '' : 'bg-primary/10'
                  }`}>
                    {opt.id === 'side-by-side' && (
                      <div className="flex h-full">
                        <div className="w-1/2 p-1 flex flex-col justify-center space-y-0.5"><div className="w-full h-0.5 bg-gray-200"/><div className="w-2/3 h-0.5 bg-gray-200"/></div>
                        <div className="w-1/2 bg-gray-300"/>
                      </div>
                    )}
                    {opt.id === 'split-reversed' && (
                      <div className="flex flex-row-reverse h-full">
                        <div className="w-1/2 p-1 flex flex-col justify-center space-y-0.5"><div className="w-full h-0.5 bg-gray-200"/><div className="w-2/3 h-0.5 bg-gray-200"/></div>
                        <div className="w-1/2 bg-gray-300"/>
                      </div>
                    )}
                    {opt.id === 'centered' && (
                      <div className="flex flex-col h-full items-center justify-center p-1 space-y-1">
                        <div className="w-1/2 h-0.5 bg-gray-200"/>
                        <div className="w-2/3 h-1.5 bg-gray-300 rounded-sm"/>
                      </div>
                    )}
                    {opt.id === 'fullscreen-bg' && (
                      <div className="flex h-full items-center justify-center bg-gray-400">
                        <div className="w-1/2 h-0.5 bg-white/50"/>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-6 bg-gray-50 p-8 rounded-[2rem] border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Title</label>
            <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-white border border-gray-200 rounded-xl px-5 py-4 focus:border-accent outline-none font-bold text-primary" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Subtitle</label>
            <input value={formData.subtitle} onChange={e => setFormData({ ...formData, subtitle: e.target.value })} className="w-full bg-white border border-gray-200 rounded-xl px-5 py-4 focus:border-accent outline-none" />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Description/Main Content</label>
          <textarea 
            value={formData.description} 
            onChange={e => setFormData({ ...formData, description: e.target.value })} 
            className="w-full bg-white border border-gray-200 rounded-xl px-5 py-4 h-32 resize-none focus:border-accent outline-none text-sm" 
            placeholder={formData.type === 'stats' ? "Example: 2000+ Students | 10+ Mentors | 45% Win-Rate" : "Enter content here..."}
          />
          {formData.type === 'stats' && (
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1 italic">
              Use "|" or ";" to separate stats. Format: [Value] [Label]
            </p>
          )}
        </div>
      </div>

      {/* Media Management */}
      {['hero', 'features', 'cta', 'custom'].includes(formData.type) && renderMediaItems()}

      {/* Buttons Management */}
      {['hero', 'cta', 'features', 'custom'].includes(formData.type) && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-display font-black text-primary uppercase text-sm tracking-widest flex items-center">
              <LinkIcon className="w-4 h-4 mr-2" />
              Call to Action Buttons
            </h4>
            <button type="button" onClick={addButton} className="text-[10px] font-black text-accent uppercase tracking-widest hover:underline">+ Add Button</button>
          </div>
          <div className="space-y-2">
            {(formData.buttons || []).map((b: any, i: number) => (
              <div key={b.id} className="grid grid-cols-3 gap-2 items-center">
                 <input value={b.label} onChange={e => updateButton(i, 'label', e.target.value)} className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs font-bold" placeholder="Label" />
                 <input value={b.link} onChange={e => updateButton(i, 'link', e.target.value)} className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs font-mono" placeholder="Link" />
                 <div className="flex items-center space-x-2">
                    <select value={b.variant} onChange={e => updateButton(i, 'variant', e.target.value)} className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-[10px] flex-grow font-bold uppercase tracking-widest">
                      <option value="primary">Solid</option>
                      <option value="outline">Outline</option>
                    </select>
                    <button type="button" onClick={() => {
                       const list = [...formData.buttons];
                       list.splice(i, 1);
                       setFormData({ ...formData, buttons: list });
                    }} className="text-red-500"><X className="w-3 h-3" /></button>
                 </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <button 
        type="submit" 
        disabled={isSaving}
        className={`w-full py-5 rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl transition-all flex items-center justify-center space-x-3 ${
          isSaving 
          ? 'bg-primary/50 text-white cursor-not-allowed' 
          : 'bg-primary text-white hover:bg-accent hover:text-primary'
        }`}
      >
        {isSaving ? (
          <>
            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            <span>Saving Changes...</span>
          </>
        ) : (
          <span>{initialData ? 'Publish Changes' : 'Build Section'}</span>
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
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Student Name</label>
          <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 font-bold text-primary focus:border-accent outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Location</label>
          <input required value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 focus:border-accent outline-none" placeholder="e.g. Mumbai" />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Star Rating (1-5)</label>
        <input required type="number" min="1" max="5" value={formData.rating} onChange={e => setFormData({ ...formData, rating: parseInt(e.target.value) })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 focus:border-accent outline-none" />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Review Text</label>
        <textarea required value={formData.review} onChange={e => setFormData({ ...formData, review: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 h-32 resize-none focus:border-accent outline-none italic" />
      </div>
      <button 
        type="submit" 
        disabled={isSaving}
        className={`w-full mt-4 py-5 rounded-xl font-black uppercase tracking-widest shadow-xl transition-all flex items-center justify-center space-x-3 ${
          isSaving 
          ? 'bg-primary/50 text-white cursor-not-allowed' 
          : 'bg-primary text-white hover:bg-accent hover:text-primary'
        }`}
      >
        {isSaving ? (
          <>
            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            <span>Publishing...</span>
          </>
        ) : (
          <span>Publish Student Result</span>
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
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Ad Type</label>
          <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 focus:border-accent outline-none font-bold text-primary">
            <option value="banner">Banner Image</option>
            <option value="video">Video URL</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Placement</label>
          <select value={formData.placement} onChange={e => setFormData({ ...formData, placement: e.target.value as any })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 focus:border-accent outline-none">
            <option value="top">Top Bar</option>
            <option value="sidebar">Sidebar</option>
            <option value="inline">Inline (Articles)</option>
            <option value="popup">Popup Modal</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Media URL / Upload Image</label>
        <div className="flex items-center space-x-4">
           {formData.type === 'banner' && (
             <label className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors border-2 border-dashed border-gray-300 overflow-hidden relative group shrink-0">
               {formData.url ? (
                 <>
                   <img src={formData.url.includes('drive.google.com') ? `https://drive.google.com/uc?id=${formData.url.match(/\/d\/([^/?\s]+)/)?.[1] || formData.url.match(/id=([^&?]+)/)?.[1]}` : formData.url} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                   <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                     <Upload className="w-6 h-6 text-white" />
                   </div>
                 </>
               ) : (
                 <Upload className="w-6 h-6 text-gray-400" />
               )}
               <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
             </label>
           )}
           <div className="flex-grow space-y-2">
             <input 
               value={formData.url} 
               onChange={e => setFormData({ ...formData, url: e.target.value })} 
               className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 focus:border-accent outline-none font-mono text-xs" 
               placeholder="Paste URL..." 
             />
             <div className="text-[10px] text-gray-400">Recommended size depends on placement. Max 1MB.</div>
           </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Redirect Destination (Link)</label>
        <div className="relative">
          <LinkIcon className="absolute left-5 top-5 w-4 h-4 text-gray-300" />
          <input value={formData.redirectLink} onChange={e => setFormData({ ...formData, redirectLink: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-12 pr-5 py-4 focus:border-accent outline-none font-mono text-sm" placeholder="https://..." />
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <input type="checkbox" id="ad-visible" checked={formData.isVisible} onChange={e => setFormData({ ...formData, isVisible: e.target.checked })} className="w-4 h-4 accent-accent" />
        <label htmlFor="ad-visible" className="text-xs font-bold text-primary uppercase">Active and visible to public</label>
      </div>

      <button 
        type="submit" 
        disabled={isSaving}
        className={`w-full py-5 rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl transition-all flex items-center justify-center space-x-3 ${
          isSaving 
          ? 'bg-primary/50 text-white cursor-not-allowed' 
          : 'bg-primary text-white hover:bg-accent hover:text-primary'
        }`}
      >
        {isSaving ? (
          <>
            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            <span>Publishing Ad...</span>
          </>
        ) : (
          <span>Save Advertisement</span>
        )}
      </button>
    </form>
  );
}
