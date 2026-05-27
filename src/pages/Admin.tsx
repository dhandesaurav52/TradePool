import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, LogOut, Plus, Edit2, Trash2, BookOpen, MessageSquare, Star, Mail, LayoutDashboard, X, Settings as SettingsIcon, Radio, Layout, Eye, EyeOff, ArrowUp, ArrowDown, Layers, MonitorPlay, Image as ImageIcon, Video, Link as LinkIcon, MoveVertical, Upload, Check, Users, Search, Filter, Camera, Clock, Briefcase, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { storage } from '../lib/storage';
import { STORAGE_KEYS } from '../constants';
import { Testimonial, Enquiry, LandingPageSection, Advertisement, LandingPageButton, LandingMedia, AnimationStyle, JobOpening, Course, Lesson, CourseLevel, BrokerReferral } from '../types';
import { VideoPlayer } from '../components/VideoPlayer';
import { auth, db } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import AdminFeedPanel from '../components/AdminFeedPanel';


type Tab = 'testimonials' | 'enquiries' | 'landing' | 'about' | 'careers' | 'courses' | 'settings' | 'live-feed' | 'brokers';

export default function Admin() {
  const { user, isAdmin: isAdminUser, loading: authLoading, login: handleLogin, logout: handleLogout } = useAuth();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('testimonials');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{ id: string, type: string } | null>(null);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Data states
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [brokerReferrals, setBrokerReferrals] = useState<BrokerReferral[]>([]);
  const [landingSections, setLandingSections] = useState<LandingPageSection[]>([]);
  const [aboutSections, setAboutSections] = useState<LandingPageSection[]>([]);
  const [jobOpenings, setJobOpenings] = useState<JobOpening[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [liveSession, setLiveSession] = useState({ active: false, link: '', title: '', fcsApiKey: '', binanceApiKey: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [subscriptionRates, setSubscriptionRates] = useState({
    monthlyPrice: 49,
    quarterlyPrice: 149,
    yearlyPrice: 399
  });
  const [telegramSettings, setTelegramSettings] = useState({
    enabled: false,
    botToken: '',
    chatId: '',
  });
  const [showBotToken, setShowBotToken] = useState(false);
  const [telegramErrors, setTelegramErrors] = useState<{ botToken?: string; chatId?: string }>({});



  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' | 'info' | null }>({ message: '', type: null });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => prev.message === message ? { message: '', type: null } : prev);
    }, 4500);
  };

  const alert = (message: string) => {
    const isError = message.toLowerCase().includes('fail') || message.toLowerCase().includes('error') || message.toLowerCase().includes('check');
    showToast(message, isError ? 'error' : 'success');
  };

  // Enquiry Filters
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<'all' | 'new' | 'contacted' | 'resolved'>('all');

  useEffect(() => {
    if (user && isAdminUser) {
      refreshData().finally(() => setLoading(false));
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, isAdminUser, authLoading]);

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab as Tab);
    }
  }, [location.state]);

  const refreshData = async (force = false) => {
    try {
      const [t, e, l, ab, a, live, jobs, cvs, subRates, tgSettings, br] = await Promise.all([
        storage.get<Testimonial>(STORAGE_KEYS.TESTIMONIALS, force),
        storage.get<Enquiry>(STORAGE_KEYS.ENQUIRIES, force),
        storage.get<LandingPageSection>(STORAGE_KEYS.LANDING_SECTIONS, force),
        storage.get<LandingPageSection>(STORAGE_KEYS.ABOUT_SECTIONS, force),
        storage.get<Advertisement>(STORAGE_KEYS.ADS, force),
        storage.getSettings(STORAGE_KEYS.LIVE_SESSION),
        storage.get<JobOpening>(STORAGE_KEYS.JOB_OPENINGS, force),
        storage.get<Course>(STORAGE_KEYS.COURSES, force),
        storage.getSettings('subscriptions'),
        storage.getSettings('telegram'),
        storage.get<BrokerReferral>(STORAGE_KEYS.BROKER_REFERRALS, force)
      ]);

      setTestimonials(t);
      setEnquiries(e);
      setLandingSections(l.sort((a, b) => a.order - b.order));
      setAboutSections(ab.sort((a, b) => a.order - b.order));
      setAds(a.sort((a, b) => a.order - b.order));
      setJobOpenings(jobs);
      setCourses(cvs);
      setBrokerReferrals(br.sort((a, b) => a.order - b.order));
      
      if (live) setLiveSession(prev => ({ ...prev, ...live }));
      if (subRates) {
        if (subRates.monthlyPrice === 1999 || subRates.quarterlyPrice === 4999 || subRates.yearlyPrice === 14999) {
          const healed = { monthlyPrice: 49, quarterlyPrice: 149, yearlyPrice: 399 };
          await storage.saveSettings('subscriptions', healed);
          setSubscriptionRates(healed);
        } else {
          setSubscriptionRates({
            monthlyPrice: subRates.monthlyPrice ?? 49,
            quarterlyPrice: subRates.quarterlyPrice ?? 149,
            yearlyPrice: subRates.yearlyPrice ?? 399
          });
        }
      } else {
        const correctRates = { monthlyPrice: 49, quarterlyPrice: 149, yearlyPrice: 399 };
        await storage.saveSettings('subscriptions', correctRates);
        setSubscriptionRates(correctRates);
      }

      if (tgSettings) {
        setTelegramSettings({
          enabled: tgSettings.enabled ?? false,
          botToken: tgSettings.botToken ?? '',
          chatId: tgSettings.chatId ?? '',
        });
      }
    } catch (err) {
      console.error("Failed to refresh data", err);
    }
  };

  const validateTelegram = () => {
    const errs: { botToken?: string; chatId?: string } = {};
    const token = telegramSettings.botToken.trim();
    const chat = telegramSettings.chatId.trim();

    if (!token) {
      errs.botToken = "Bot Token is required.";
    } else {
      const parts = token.split(':');
      if (parts.length < 2 || !/^\d+$/.test(parts[0]) || parts[1].length < 15) {
        errs.botToken = "Invalid Bot Token format. It must follow '123456789:ABCdef...' (numbers, colon, then code).";
      }
    }

    if (!chat) {
      errs.chatId = "Chat ID or public channel username is required.";
    } else {
      const isUsername = chat.startsWith('@') && chat.length > 2 && !chat.includes(' ');
      const isNumericId = chat.startsWith('-') && chat.length > 2 && /^-?\d+$/.test(chat);
      if (!isUsername && !isNumericId) {
        errs.chatId = "Invalid Chat ID. Must start with '-' (e.g. -100188273645) or '@' (e.g. @yourchannelname).";
      }
    }

    setTelegramErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleTestTelegram = async () => {
    if (!validateTelegram()) {
      alert("Validation failed! Please review current Telegram settings shown in the input highlights.");
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch('/api/telegram/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          botToken: telegramSettings.botToken.trim(),
          chatId: telegramSettings.chatId.trim(),
          message: "🔔 *TradePool Intelligence System Test* 🔔\n\nYour Telegram Bot Integration is online and fully synchronized! 🚀\n\n_System timestamp: " + new Date().toISOString() + "_"
        })
      });
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await res.json();
        if (res.ok && data.status === 'ok') {
          alert("Telegram message dispatched successfully! Check your group or channel.");
        } else {
          console.error(data);
          alert(`Integration failed: ${data.details || data.error || 'Connection error'}`);
        }
      } else {
        const textFallback = await res.text();
        console.warn('Telegram send endpoint returned invalid response:', textFallback);
        alert(`Failed: Server returned non-JSON response (Status: ${res.status}).`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Failed: ${err.message || 'Network error'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveTelegram = async () => {
    if (!validateTelegram()) {
      alert("Validation failed! Cannot synchronize invalid parameters.");
      return;
    }
    setIsSaving(true);
    try {
      await storage.saveSettings('telegram', telegramSettings);
      alert("Telegram configurations synchronized successfully.");
    } catch (err) {
      alert("Failed to synchronize Telegram configurations.");
    } finally {
      setIsSaving(false);
    }
  };



  const handleDelete = async (id: string, type: string) => {
    let storageKey = '';
    if (type === 'landing') {
      storageKey = STORAGE_KEYS.LANDING_SECTIONS;
    } else if (type === 'about') {
      storageKey = STORAGE_KEYS.ABOUT_SECTIONS;
    } else if (type === 'ads') {
      storageKey = STORAGE_KEYS.ADS;
    } else if (type === 'courses') {
      storageKey = STORAGE_KEYS.COURSES;
    } else if (type === 'brokers') {
      storageKey = STORAGE_KEYS.BROKER_REFERRALS;
    } else {
      storageKey = STORAGE_KEYS[type.toUpperCase() as keyof typeof STORAGE_KEYS];
    }
    
    if (storageKey) {
      try {
        await storage.deleteItem(storageKey, id);
        
        // Use local state updates instead of full refreshData for better speed
        if (type === 'testimonials') setTestimonials(prev => prev.filter(i => i.id !== id));
        else if (type === 'enquiries') setEnquiries(prev => prev.filter(i => i.id !== id));
        else if (type === 'landing') setLandingSections(prev => prev.filter(i => i.id !== id));
        else if (type === 'about') setAboutSections(prev => prev.filter(i => i.id !== id));
        else if (type === 'ads') setAds(prev => prev.filter(i => i.id !== id));
        else if (type === 'careers') setJobOpenings(prev => prev.filter(i => i.id !== id));
        else if (type === 'courses') setCourses(prev => prev.filter(i => i.id !== id));
        else if (type === 'brokers') setBrokerReferrals(prev => prev.filter(i => i.id !== id));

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
    
    // Snappy UI: Update local state immediately
    if (isAbout) {
      setAboutSections(prev => prev.map(s => s.id === id ? updated : s));
    } else {
      setLandingSections(prev => prev.map(s => s.id === id ? updated : s));
    }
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

  const toggleBrokerVisibility = async (id: string) => {
    const broker = brokerReferrals.find(b => b.id === id);
    if (!broker) return;
    const updated = { ...broker, isVisible: !broker.isVisible };
    await storage.saveItem(STORAGE_KEYS.BROKER_REFERRALS, id, updated);
    setBrokerReferrals(prev => prev.map(b => b.id === id ? updated : b));
  };

  const reorderBroker = async (id: string, direction: 'up' | 'down') => {
    const list = [...brokerReferrals];
    const index = list.findIndex(b => b.id === id);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= list.length) return;
    
    [list[index], list[newIndex]] = [list[newIndex], list[index]];
    
    const updated = list.map((b, i) => ({ ...b, order: i }));
    await storage.set(STORAGE_KEYS.BROKER_REFERRALS, updated);
    setBrokerReferrals(updated);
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
           className="w-full max-w-xl mx-auto premium-card p-10 md:p-14 text-center relative bg-subtle/40 backdrop-blur-3xl border-premium-border/50 group"
        >
          <div className="absolute inset-0 bg-premium-grid opacity-5 pointer-events-none"></div>
          
          <motion.div 
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            className="w-24 h-24 bg-accent/10 border border-accent/20 rounded-3xl flex items-center justify-center mb-10 mx-auto relative group-hover:border-accent/40 transition-all duration-500 shadow-[0_0_50px_rgba(34,197,94,0.1)]"
          >
            <div className="absolute inset-0 bg-accent/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all" />
            <Lock className="w-10 h-10 text-accent relative z-10" />
          </motion.div>

          <h1 className="text-4xl md:text-5xl font-display font-black text-text mb-4 tracking-tight uppercase italic flex items-center justify-center">
            TRADE<span className="text-pool-green ml-2">POOL</span>
          </h1>
          <div className="text-[10px] font-black text-accent uppercase tracking-[0.5em] mb-12 opacity-80 italic">
            Institutional Control Unit
          </div>

          <div className="space-y-8">
            <div className="p-8 bg-subtle border border-premium-border/50 rounded-2xl text-left backdrop-blur-sm group-hover:border-accent/40 transition-all duration-500">
              <p className="text-text-muted text-lg font-body leading-relaxed italic">
                {user 
                  ? 'Your current credentials do not have administrative clearance. Switch nodes or connect with the network architect.' 
                  : 'Welcome back, Mentor. Initialize your intelligence session with your registered Google identity.'
                }
              </p>
            </div>
            
            <button
              onClick={user ? handleLogout : handleLogin}
              className="w-full bg-accent text-primary py-6 rounded-md text-[11px] font-black uppercase tracking-[0.4em] hover:brightness-110 hover:scale-[1.02] active:scale-95 transition-all shadow-[0_0_40px_rgba(34,197,94,0.15)] flex items-center justify-center space-x-4 group"
            >
              {user ? (
                <>
                  <LogOut className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
                  <span>Terminate Node</span>
                </>
              ) : (
                <>
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-text rounded-full flex items-center justify-center shadow-lg border border-premium-border/50">
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                  </div>
                  <span>Initialize Portal</span>
                </>
              )}
            </button>

            {!user && (
              <p className="text-[9px] text-text-muted/60 font-black uppercase tracking-[0.3em] flex items-center justify-center italic opacity-60">
                 Shielded by High-Level Encryption Protocol
              </p>
            )}
          </div>
        </motion.div>

        {/* Decorative elements */}
        <div className="fixed bottom-12 left-12 text-text/10 text-[9px] font-black tracking-[0.4em] hidden lg:block uppercase italic">
          SECURE_AUTH_NODE // SYNC_STABLE_V2
        </div>
        <div className="fixed bottom-12 right-12 text-text/10 text-[9px] font-black tracking-[0.4em] hidden lg:block uppercase italic">
          © 2025 TRADEPOOL COLLECTIVE
        </div>
      </div>
    );
  }

  const getLevelStyles = (level?: string) => {
    const l = level?.toUpperCase();
    if (l === 'BEGINNER') return 'bg-green-500/10 text-green-400 border-green-500/20';
    if (l === 'INTERMEDIATE') return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
    return 'bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]';
  };

  return (
    <div className="min-h-[calc(100vh-88px)] md:h-[calc(100vh-88px)] bg-primary flex flex-col md:flex-row text-text overflow-x-hidden md:overflow-hidden relative">
      <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
      
      {/* Sidebar - Mobile Horizontal / Desktop Vertical */}
      <aside className={`w-full ${isSidebarCollapsed ? 'md:w-20' : 'md:w-60'} bg-dark-card/40 backdrop-blur-3xl border-b md:border-b-0 md:border-r border-premium-border/50 flex flex-col relative z-20 shrink-0 transition-all duration-300`}>
        <div className="p-3.5 md:p-4 border-b border-premium-border/50 flex items-center justify-between">
          <div className={`flex items-center space-x-2.5 ${isSidebarCollapsed ? 'md:hidden' : ''}`}>
             <div className="w-8 h-8 md:w-9 md:h-9 bg-subtle border border-premium-border/50 rounded-xl flex items-center justify-center text-accent shadow-[0_0_12px_rgba(34,197,94,0.08)]">
                <LayoutDashboard className="w-4 h-4 md:w-[18px] md:h-[18px]" />
             </div>
             <div className="flex flex-col">
                <span className="font-display font-bold text-text uppercase tracking-tight italic text-base md:text-lg leading-tight">CONSOLE</span>
                <span className="text-[7px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic leading-tight">Intelligence Hub</span>
             </div>
          </div>

          {/* Collapsed Sidebar Handle */}
          {isSidebarCollapsed && (
            <div className="hidden md:flex flex-col items-center justify-center w-full">
              <button 
                onClick={() => setIsSidebarCollapsed(false)}
                className="w-8 h-8 bg-subtle hover:bg-zinc-800 border border-premium-border/30 rounded-lg flex items-center justify-center text-accent hover:text-white transition shadow-[0_0_8px_rgba(34,197,94,0.1)] cursor-pointer"
                title="Expand Workspace Interface"
              >
                <ChevronRight className="w-4 h-4 animate-pulse text-accent" />
              </button>
            </div>
          )}

          <div className="flex items-center space-x-1.5">
            {!isSidebarCollapsed && (
              <button 
                onClick={() => setIsSidebarCollapsed(true)}
                className="hidden md:flex w-7 h-7 bg-subtle hover:bg-zinc-800 border border-premium-border/30 rounded-lg items-center justify-center text-text-muted hover:text-white transition cursor-pointer"
                title="Collapse Workspace Interface"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            )}
            
            <button onClick={handleLogout} className="text-text-muted/60 hover:text-red-600 transition-all duration-300 hover:scale-105 cursor-pointer">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {/* Navigation - Horizontal scroll on mobile */}
        <nav className="flex md:flex-col overflow-x-auto md:overflow-y-auto p-3 md:p-4 gap-1.5 md:space-y-1.5 custom-scrollbar no-scrollbar">
          {(['testimonials', 'enquiries', 'landing', 'about', 'careers', 'courses', 'settings', 'live-feed', 'brokers'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 ${isSidebarCollapsed ? 'md:w-12 md:px-0 md:justify-center' : 'md:w-full'} flex items-center space-x-3 px-3.5 py-2 rounded-lg font-bold text-[10px] uppercase tracking-wider transition-all italic whitespace-nowrap cursor-pointer ${
                activeTab === tab 
                ? 'bg-accent text-primary shadow-[0_0_20px_rgba(34,197,94,0.15)]' 
                : 'text-text-muted hover:bg-subtle hover:text-text border border-transparent'
              }`}
              title={isSidebarCollapsed ? tab.toUpperCase() : ''}
            >
              {tab === 'testimonials' && <Star className="w-3.5 h-3.5 text-current shrink-0" />}
              {tab === 'enquiries' && <Mail className="w-3.5 h-3.5 text-current shrink-0" />}
              {tab === 'landing' && <Layers className="w-3.5 h-3.5 text-current shrink-0" />}
              {tab === 'about' && <Users className="w-3.5 h-3.5 text-current shrink-0" />}
              {tab === 'careers' && <Briefcase className="w-3.5 h-3.5 text-current shrink-0" />}
              {tab === 'courses' && <BookOpen className="w-3.5 h-3.5 text-current shrink-0" />}
              {tab === 'settings' && <SettingsIcon className="w-3.5 h-3.5 text-current shrink-0" />}
              {tab === 'live-feed' && <Radio className="w-3.5 h-3.5 text-current animate-pulse text-pool-green shrink-0" />}
              {tab === 'brokers' && <LinkIcon className="w-3.5 h-3.5 text-current shrink-0" />}
              <span className={`capitalize ${isSidebarCollapsed ? 'md:hidden' : ''}`}>{tab === 'landing' ? 'Landing' : tab === 'about' ? 'About' : tab === 'live-feed' ? 'Levels and Signals' : tab === 'brokers' ? 'Brokers Referrals' : tab}</span>
            </button>
          ))}
        </nav>
 
        <div className={`hidden md:block p-4 border-t border-premium-border/50 ${isSidebarCollapsed ? 'md:hidden' : ''}`}>
          <div className="flex items-center space-x-2.5 mb-2">
             <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.4)]"></div>
             <span className="text-[9px] font-bold text-text-muted/80 uppercase tracking-widest italic">Node Stable</span>
          </div>
          <div className="text-[8px] text-text-muted/50 font-semibold uppercase tracking-wider italic">
            Tradepool Console v2.0 <br /> Last Sync: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </aside>
 
      {/* Main Content */}
      <main className="flex-grow p-4 md:p-6 overflow-y-auto custom-scrollbar relative z-10">
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pb-4 border-b border-premium-border/20">
           <div>
              <div className="text-accent text-[8px] font-bold uppercase tracking-[0.4em] mb-2 italic flex items-center">
                 <div className="w-6 h-[1px] bg-accent mr-2"></div>
                 Operational Sector
              </div>
              <h2 className="text-2xl md:text-3xl font-display font-bold text-text uppercase italic tracking-tight leading-none">
                {activeTab === 'landing' ? 'Landing Page' : activeTab === 'about' ? 'About Page' : activeTab === 'live-feed' ? 'Levels and Signals' : activeTab === 'brokers' ? 'Brokers Referrals' : activeTab}
              </h2>
           </div>
           
           {activeTab !== 'enquiries' && activeTab !== 'settings' && activeTab !== 'live-feed' && (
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
                   setShowModal(true);
                 } else if (activeTab === 'brokers') {
                   setEditingItem({
                     id: 'broker-' + Date.now(),
                     brokerName: '',
                     logoUrl: '',
                     referralLink: '',
                     description: '',
                     rating: 5,
                     badge: 'Trusted Partner',
                     order: brokerReferrals.length,
                     isVisible: true
                   });
                   setShowModal(true);
                 } else {
                   setEditingItem(null);
                   setShowModal(true);
                 }
               }}
               className="w-full md:w-auto px-6 py-2.5 bg-accent text-primary rounded-lg text-[10px] font-bold uppercase tracking-[0.25em] hover:brightness-110 hover:scale-[1.02] transition-all shadow-[0_0_20px_rgba(34,197,94,0.15)] flex items-center justify-center space-x-2 italic"
             >
               <Plus className="w-4 h-4" />
               <span>Initialize New Node</span>
             </button>
           )}
        </header>

        { (
          <div className="premium-card bg-dark-card/40 backdrop-blur-3xl border-premium-border/50 rounded-xl shadow-2xl overflow-hidden relative">
            <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
            
            <div className="relative z-10">
          {activeTab === 'landing' && (
             <div className="p-6 md:p-8 space-y-8">
                <div className="flex items-center justify-between">
                   <h3 className="text-xl font-display font-black text-text uppercase italic tracking-tight">Operational <span className="text-accent underline underline-offset-4 decoration-accent/20">Sections</span></h3>
                   <div className="text-[9px] font-black text-text-muted/60 uppercase tracking-[0.2em] italic flex items-center">
                      <MoveVertical className="w-3.5 h-3.5 mr-2 text-accent" />
                      Sequence Optimization Active
                   </div>
                </div>

                <div className="space-y-4 md:space-y-6">
                   {landingSections.map((section, idx) => (
                      <div key={section.id} className={`flex flex-col md:flex-row md:items-center p-6 md:p-8 rounded-xl border transition-all duration-500 group space-y-4 md:space-y-0 ${section.isVisible ? 'bg-subtle border-premium-border/50 hover:border-accent/40' : 'bg-dark-card/40 border-premium-border/30 opacity-40'}`}>
                         <div className="flex flex-row md:flex-col space-x-4 md:space-x-0 md:space-y-3 mr-0 md:mr-8 justify-center md:justify-start">
                            <button onClick={() => reorderSection(section.id, 'up')} disabled={idx === 0} className="text-text-muted/60 hover:text-accent disabled:opacity-0 transition-colors p-2"><ArrowUp className="w-5 h-5" /></button>
                            <button onClick={() => reorderSection(section.id, 'down')} disabled={idx === landingSections.length - 1} className="text-text-muted/60 hover:text-accent disabled:opacity-0 transition-colors p-2"><ArrowDown className="w-5 h-5" /></button>
                         </div>
                         <div className="flex-grow text-center md:text-left">
                            <div className="flex flex-col md:flex-row md:items-center md:space-x-4 mb-2 gap-2">
                               <span className="inline-block self-center md:self-auto px-3 py-1 rounded-md bg-accent/10 border border-accent/20 text-accent text-[9px] font-black uppercase tracking-[0.2em] italic">{section.type}</span>
                               <h4 className="font-display font-black text-text uppercase italic tracking-tight text-lg md:text-xl group-hover:text-accent transition-colors truncate max-w-[200px] md:max-w-sm mx-auto md:mx-0">{section.title || (section.type === 'stats' ? section.description : 'Untitled Protocol')}</h4>
                            </div>
                            <div className="text-[9px] text-text-muted/60 font-black uppercase tracking-[0.3em] italic">Sector ID: {section.id}</div>
                         </div>
                         <div className="flex items-center justify-center md:justify-end space-x-4">
                            <button onClick={() => toggleVisibility(section.id)} className={`p-3 rounded-xl border border-premium-border/20 transition-all ${section.isVisible ? 'text-accent bg-accent/5 border-accent/20' : 'text-text-muted/60 hover:bg-subtle'}`}>
                               {section.isVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                            </button>
                            <button onClick={() => { setEditingItem(section); setShowModal(true); }} className="p-3 text-text-muted/40 hover:text-text hover:bg-subtle border border-premium-border/30 rounded-xl transition-all">
                               <Edit2 className="w-5 h-5" />
                            </button>
                            <button onClick={() => setShowDeleteConfirm({ id: section.id, type: 'landing' })} className="p-3 text-text-muted/70 hover:text-red-500 hover:bg-red-500/5 border border-premium-border/30 rounded-xl transition-all">
                               <Trash2 className="w-5 h-5" />
                            </button>
                         </div>
                      </div>
                   ))}
                </div>

                <div className="pt-16 border-t border-premium-border/50">
                   <div className="flex items-center justify-between mb-10">
                      <h3 className="text-2xl font-display font-black text-text uppercase italic tracking-tighter">Broadcast <span className="text-accent underline underline-offset-8 decoration-accent/20">Protocols</span></h3>
                      <button 
                        onClick={() => { setEditingItem({ id: 'ad-' + Date.now(), type: 'banner', url: '', redirectLink: '', placement: 'top', isVisible: true, order: 0 }); setShowModal(true); setActiveTab('landing' as any); }} 
                        className="px-8 py-3 bg-subtle border border-premium-border/50 rounded-md text-[10px] font-black uppercase tracking-[0.3em] italic text-text-muted hover:text-accent hover:border-accent transition-all"
                      >
                         Configure Advertisements
                      </button>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {ads.map(ad => (
                         <div key={ad.id} className="p-6 rounded-xl border border-premium-border/50 flex items-center space-x-6 bg-subtle hover:border-accent/20 transition-all group">
                            <div className="w-20 h-16 bg-primary border border-premium-border/30 rounded-lg flex items-center justify-center overflow-hidden relative">
                               <div className="absolute inset-0 bg-premium-grid opacity-20"></div>
                               {ad.type === 'banner' ? <ImageIcon className="w-8 h-8 text-text-muted/60 group-hover:text-accent transition-colors" /> : <Video className="w-8 h-8 text-text-muted/60 group-hover:text-accent transition-colors" />}
                            </div>
                            <div className="flex-grow">
                               <div className="text-[10px] font-black text-accent uppercase tracking-[0.3em] mb-1 italic">{ad.placement} Node</div>
                               <div className="text-[11px] text-text-muted font-bold tracking-tight truncate max-w-[180px] italic">{ad.redirectLink}</div>
                            </div>
                            <div className="relative">
                               <div className={`w-3 h-3 rounded-full ${ad.isVisible ? 'bg-accent shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 'bg-subtle'}`} />
                            </div>
                         </div>
                      ))}
                      {ads.length === 0 && <div className="col-span-2 text-center py-10 bg-subtle border border-dashed border-premium-border/30 rounded-2xl text-[11px] font-black uppercase tracking-[0.4em] text-text-muted/60 italic">No broadcast nodes active.</div>}
                   </div>
                </div>
             </div>
          )}

          {activeTab === 'about' && (
             <div className="p-10 space-y-12">
                <div className="flex items-center justify-between">
                   <h3 className="text-2xl font-display font-black text-text uppercase italic tracking-tighter">About <span className="text-accent underline underline-offset-8 decoration-accent/20">Protocols</span></h3>
                   <div className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em] italic flex items-center">
                      <Layers className="w-4 h-4 mr-3 text-accent" />
                      Sequence Synchronization
                   </div>
                </div>

                <div className="space-y-4 md:space-y-6">
                   {aboutSections.map((section, idx) => (
                      <div key={section.id} className={`flex flex-col md:flex-row md:items-center p-6 md:p-8 rounded-xl border transition-all duration-500 group space-y-4 md:space-y-0 ${section.isVisible ? 'bg-subtle border-premium-border/50 hover:border-accent/40' : 'bg-dark-card/40 border-premium-border/20 opacity-40'}`}>
                         <div className="flex flex-row md:flex-col space-x-4 md:space-x-0 md:space-y-3 mr-0 md:mr-8 justify-center md:justify-start">
                            <button onClick={() => reorderSection(section.id, 'up', 'about')} disabled={idx === 0} className="text-text-muted/60 hover:text-accent disabled:opacity-0 transition-colors p-2"><ArrowUp className="w-5 h-5" /></button>
                            <button onClick={() => reorderSection(section.id, 'down', 'about')} disabled={idx === aboutSections.length - 1} className="text-text-muted/60 hover:text-accent disabled:opacity-0 transition-colors p-2"><ArrowDown className="w-5 h-5" /></button>
                         </div>
                         <div className="flex-grow text-center md:text-left">
                            <div className="flex flex-col md:flex-row md:items-center md:space-x-4 mb-2 gap-2">
                               <span className="inline-block self-center md:self-auto px-3 py-1 rounded-md bg-accent/10 border border-accent/20 text-accent text-[9px] font-black uppercase tracking-[0.2em] italic">{section.type}</span>
                               <h4 className="font-display font-black text-text uppercase italic tracking-tight text-lg md:text-xl group-hover:text-accent transition-colors truncate max-w-[200px] md:max-w-sm mx-auto md:mx-0">{section.title || (section.type === 'stats' ? section.description : 'Untitled Component')}</h4>
                            </div>
                            <div className="text-[9px] text-text-muted/60 font-black uppercase tracking-[0.3em] italic">Structure ID: {section.id}</div>
                         </div>
                         <div className="flex items-center justify-center md:justify-end space-x-4">
                            <button onClick={() => toggleVisibility(section.id, 'about')} className={`p-3 rounded-xl border border-premium-border/20 transition-all ${section.isVisible ? 'text-accent bg-accent/5 border-accent/20' : 'text-text-muted/60 hover:bg-subtle'}`}>
                               {section.isVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                            </button>
                            <button onClick={() => { setEditingItem(section); setShowModal(true); }} className="p-3 text-text-muted/40 hover:text-text hover:bg-subtle border border-premium-border/30 rounded-xl transition-all">
                               <Edit2 className="w-5 h-5" />
                            </button>
                            <button onClick={() => setShowDeleteConfirm({ id: section.id, type: 'about' })} className="p-3 text-text-muted/40 hover:text-red-500 hover:bg-red-500/5 border border-premium-border/30 rounded-xl transition-all">
                               <Trash2 className="w-5 h-5" />
                            </button>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          )}



          {activeTab === 'settings' && (
            <div className="p-6 md:p-10 space-y-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 premium-card p-8 bg-subtle/40 border-accent/20 relative overflow-hidden group">
                 <div className="absolute inset-0 bg-premium-grid opacity-10 pointer-events-none"></div>
                 <div className="space-y-4 relative z-10">
                    <div className="text-[9px] font-black text-accent uppercase tracking-[0.5em] italic flex items-center mb-2">
                       <div className="w-8 h-[1px] bg-accent mr-3"></div>
                       Main-Net Presence
                    </div>
                    <h4 className="text-3xl font-display font-black text-text uppercase italic tracking-tight leading-none group-hover:text-accent transition-colors flex items-center">
                      <Radio className={`w-8 h-8 mr-4 ${liveSession.active ? 'text-red-600 animate-pulse' : 'text-text-muted/60'}`} />
                      Live Network Broadcast
                    </h4>
                    <p className="text-text-muted/60 text-lg font-body italic leading-relaxed max-w-xl">Initialize global synchronization protocols across the entire architecture. Real-time metrics will be prioritized.</p>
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
                     : 'bg-accent text-primary hover:brightness-110 hover:scale-[1.02] transition-all shadow-[0_0_30px_rgba(34,197,94,0.2)]'
                   }`}
                 >
                   <span className="relative z-10">{liveSession.active ? 'TERMINATE_LIVE' : 'INITIALIZE_LIVE'}</span>
                 </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                   <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em] italic flex items-center">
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
                     className="w-full bg-subtle border border-premium-border rounded-md px-8 py-6 focus:border-accent text-text outline-none font-mono text-sm transition-all focus:bg-subtle/20" 
                     placeholder="https://secure.stream.protocol/..."
                   />
                </div>
                <div className="space-y-4">
                   <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em] italic flex items-center">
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
                     className="w-full bg-subtle border border-premium-border rounded-md px-8 py-6 focus:border-accent text-text outline-none font-display font-black uppercase italic tracking-widest transition-all focus:bg-subtle/20" 
                     placeholder="INTELLIGENCE_SESSION_NIFTY50"
                   />
                </div>
              </div>



              {/* Subscription Pricing Protocols */}
              <div className="border border-premium-border/30 p-8 md:p-10 rounded-3xl bg-subtle/20 space-y-6 relative overflow-hidden mb-8">
                 <div className="absolute inset-0 bg-premium-grid opacity-[0.03] pointer-events-none"></div>
                 <div className="space-y-2 relative z-10">
                    <div className="text-[9px] font-black text-accent uppercase tracking-[0.4em] italic flex items-center">
                       <div className="w-6 h-[1px] bg-accent mr-3"></div>
                       Financial Ledger Protocols
                    </div>
                    <h5 className="font-display font-black text-text uppercase italic tracking-wider text-2xl">Subscription Rates</h5>
                    <p className="text-text-muted/60 text-xs italic">Configure real-time licensing access fees for trader passes.</p>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-widest italic block text-left">Monthly licensing (₹)</label>
                       <input 
                         type="number"
                         value={subscriptionRates.monthlyPrice}
                         onChange={(e) => setSubscriptionRates(prev => ({ ...prev, monthlyPrice: Number(e.target.value) }))}
                         className="w-full bg-subtle border border-premium-border/55 rounded-xl px-6 py-4 focus:border-accent text-text outline-none font-mono text-sm transition-all text-center font-bold"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-widest italic block text-left">Quarterly licensing (₹)</label>
                       <input 
                         type="number"
                         value={subscriptionRates.quarterlyPrice}
                         onChange={(e) => setSubscriptionRates(prev => ({ ...prev, quarterlyPrice: Number(e.target.value) }))}
                         className="w-full bg-subtle border border-premium-border/55 rounded-xl px-6 py-4 focus:border-accent text-text outline-none font-mono text-sm transition-all text-center font-bold"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-widest italic block text-left">Yearly licensing (₹)</label>
                       <input 
                         type="number"
                         value={subscriptionRates.yearlyPrice}
                         onChange={(e) => setSubscriptionRates(prev => ({ ...prev, yearlyPrice: Number(e.target.value) }))}
                         className="w-full bg-subtle border border-premium-border/55 rounded-xl px-6 py-4 focus:border-accent text-text outline-none font-mono text-sm transition-all text-center font-bold"
                       />
                    </div>
                 </div>

                 <div className="flex justify-end pt-2 relative z-10">
                    <button 
                      onClick={async () => {
                        setIsSaving(true);
                        try {
                          await storage.saveSettings('subscriptions', subscriptionRates);
                          alert("Subscription rates synchronized successfully.");
                        } catch (err) {
                          alert("Failed to synchronize subscription structures.");
                        } finally {
                          setIsSaving(false);
                        }
                      }}
                      className="px-10 py-5 bg-accent text-primary text-[10px] font-black uppercase tracking-widest hover:brightness-110 hover:scale-[1.02] transition-all rounded-md italic flex items-center space-x-2 animate-pulse"
                    >
                      <span>SYNCHRONIZE_PRICING</span>
                    </button>
                 </div>
              </div>

              {/* Telegram Dispatch Configuration */}
              <div className="border border-premium-border/30 p-8 md:p-10 rounded-3xl bg-subtle/20 space-y-6 relative overflow-hidden mb-8">
                 <div className="absolute inset-0 bg-premium-grid opacity-[0.03] pointer-events-none"></div>
                 <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
                    <div className="space-y-2">
                       <div className="text-[9px] font-black text-accent uppercase tracking-[0.4em] italic flex items-center">
                          <div className="w-6 h-[1px] bg-accent mr-3"></div>
                          External Dispatch Protocols
                       </div>
                       <h5 className="font-display font-black text-text uppercase italic tracking-wider text-2xl">Telegram Bot Integration</h5>
                       <p className="text-text-muted/60 text-xs italic">Sync active signals directly to your Telegram channel or workspace group.</p>
                    </div>

                    <div className="flex items-center space-x-3 bg-black/35 px-4 py-3 rounded-2xl border border-premium-border/30">
                       <span className="text-[10px] font-black uppercase tracking-widest text-text-muted/60">Auto-Dispatch active</span>
                       <button
                         onClick={() => setTelegramSettings(prev => ({ ...prev, enabled: !prev.enabled }))}
                         className={`w-12 h-6 rounded-full p-1 transition-all ${
                           telegramSettings.enabled ? 'bg-accent' : 'bg-premium-border/40'
                         }`}
                       >
                         <div className={`w-4 h-4 rounded-full bg-white transition-all transform ${
                           telegramSettings.enabled ? 'translate-x-6' : 'translate-x-0'
                         }`} />
                       </button>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                    <div className="space-y-2 text-left">
                       <div className="flex justify-between items-center text-left">
                          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-widest italic block">Telegram Bot Token</label>
                          {telegramErrors.botToken && (
                             <span className="text-[9px] text-red-400 font-mono italic font-bold">Invalid Format</span>
                          )}
                       </div>
                       <div className="relative">
                          <input 
                            type={showBotToken ? "text" : "password"}
                            value={telegramSettings.botToken}
                            onChange={(e) => {
                              setTelegramSettings(prev => ({ ...prev, botToken: e.target.value }));
                              if (telegramErrors.botToken) {
                                setTelegramErrors(prev => ({ ...prev, botToken: undefined }));
                              }
                            }}
                            className={`w-full bg-subtle border ${
                              telegramErrors.botToken ? 'border-red-500/80 focus:border-red-500' : 'border-premium-border/55 focus:border-accent'
                            } rounded-xl pl-6 pr-12 py-4 text-text outline-none font-mono text-xs transition-all font-semibold`}
                            placeholder="1234567890:ABCdefGhIJKlmNoPQRsTUVwxyZ..."
                          />
                          <button
                            type="button"
                            onClick={() => setShowBotToken(!showBotToken)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text h-5 w-5 flex items-center justify-center transition-all"
                          >
                            {showBotToken ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                       </div>
                       {telegramErrors.botToken && (
                          <p className="text-[10px] text-red-500 font-semibold font-mono italic mt-1 text-left">{telegramErrors.botToken}</p>
                       )}
                       <p className="text-[8px] text-text-muted/40 font-mono uppercase tracking-wider block text-left">Obtained from BotFather on Telegram (e.g., 583921...:AAH...)</p>
                    </div>

                    <div className="space-y-2 text-left">
                       <div className="flex justify-between items-center text-left">
                          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-widest italic block">Telegram Group / Channel Chat ID</label>
                          {telegramErrors.chatId && (
                             <span className="text-[9px] text-red-400 font-mono italic font-bold">Invalid Format</span>
                          )}
                       </div>
                       <input 
                         type="text"
                         value={telegramSettings.chatId}
                         onChange={(e) => {
                           setTelegramSettings(prev => ({ ...prev, chatId: e.target.value }));
                           if (telegramErrors.chatId) {
                             setTelegramErrors(prev => ({ ...prev, chatId: undefined }));
                           }
                         }}
                         className={`w-full bg-subtle border ${
                           telegramErrors.chatId ? 'border-red-500/80 focus:border-red-500' : 'border-premium-border/55 focus:border-accent'
                         } rounded-xl px-6 py-4 text-text outline-none font-mono text-xs transition-all font-semibold`}
                         placeholder="-100xxxxxxxxxx or @yourchannel"
                       />
                       {telegramErrors.chatId && (
                          <p className="text-[10px] text-red-500 font-semibold font-mono italic mt-1 text-left">{telegramErrors.chatId}</p>
                       )}
                       <p className="text-[8px] text-text-muted/40 font-mono uppercase tracking-wider block text-left">E.g., @mychannel or numeric ID starting with -100 (e.g. -1002394871)</p>
                    </div>
                 </div>

                 <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2 relative z-10">
                    <button 
                      onClick={handleTestTelegram}
                      disabled={isSaving}
                      className="px-8 py-5 border border-premium-border/60 text-text hover:border-accent hover:text-accent text-[10px] font-black uppercase tracking-widest transition-all rounded-md italic flex items-center justify-center space-x-2"
                    >
                      <span>TEST_TELEGRAM_DISPATCH</span>
                    </button>
                    <button 
                      onClick={handleSaveTelegram}
                      disabled={isSaving}
                      className="px-10 py-5 bg-accent text-primary text-[10px] font-black uppercase tracking-widest hover:brightness-110 hover:scale-[1.02] transition-all rounded-md italic flex items-center justify-center space-x-2 animate-pulse"
                    >
                      <span>SYNCHRONIZE_TELEGRAM_BOT</span>
                    </button>
                 </div>
              </div>
            </div>
          )}


          {activeTab === 'testimonials' && (
            <div className="">
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-subtle border-b border-premium-border/50">
                      <th className="px-10 py-8 text-[11px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic">Intelligence Provider</th>
                      <th className="px-10 py-8 text-[11px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic">Data Sample</th>
                      <th className="px-10 py-8 text-[11px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-premium-border/20">
                    {testimonials.map((t) => (
                      <tr key={t.id} className="hover:bg-subtle/50 transition-all duration-300 group">
                        <td className="px-10 py-8">
                          <div className="font-display font-black text-text uppercase italic text-lg tracking-tight group-hover:text-accent transition-colors">{t.name}</div>
                          <div className="text-[10px] text-text-muted/60 font-bold uppercase tracking-widest mt-1 italic">{t.location}</div>
                        </td>
                        <td className="px-10 py-8">
                          <p className="text-text-muted/60 text-sm italic font-body max-w-md line-clamp-1 opacity-60">"{t.review}"</p>
                        </td>
                        <td className="px-10 py-8 text-right">
                           <div className="flex justify-end space-x-3">
                             <button
                               onClick={() => {
                                 setEditingItem(t);
                                 setShowModal(true);
                               }}
                               className="p-3 text-text-muted/40 hover:text-accent hover:bg-subtle/20 rounded-xl transition-all"
                             >
                               <Edit2 className="w-4 h-4" />
                             </button>
                             <button onClick={() => setShowDeleteConfirm({ id: t.id, type: 'testimonials' })} className="p-3 text-text-muted/40 hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all">
                               <Trash2 className="w-4 h-4" />
                             </button>
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-4 p-4">
                {testimonials.map((t) => (
                  <div key={t.id} className="bg-subtle/40 border border-premium-border/50 rounded-xl p-6 space-y-4">
                    <div>
                      <div className="font-display font-black text-text uppercase italic text-lg tracking-tight">{t.name}</div>
                      <div className="text-[10px] text-text-muted/60 font-bold uppercase tracking-widest italic">{t.location}</div>
                    </div>
                    <p className="text-text-muted/70 text-sm italic font-body">"{t.review}"</p>
                    <div className="flex justify-end space-x-3 pt-2 border-t border-premium-border/20">
                      <button
                        onClick={() => {
                          setEditingItem(t);
                          setShowModal(true);
                        }}
                        className="p-3 text-text-muted/60 hover:text-accent bg-background/20 rounded-xl"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => setShowDeleteConfirm({ id: t.id, type: 'testimonials' })} className="p-3 text-text-muted/60 hover:text-red-500 bg-background/20 rounded-xl">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {activeTab === 'enquiries' && (
            <div className="p-10 space-y-10">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="relative flex-grow max-w-xl">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted/60" />
                  <input
                    type="text"
                    placeholder="Search by intelligence source..."
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    className="w-full bg-subtle border border-premium-border/50 rounded-2xl pl-14 pr-6 py-4 text-sm text-text focus:border-accent outline-none font-medium backdrop-blur-xl transition-all placeholder:text-text-muted/40"
                  />
                </div>
                <div className="flex items-center space-x-4">
                   <div className="flex items-center space-x-2 text-[10px] font-black text-text-muted/70 uppercase tracking-[0.2em] italic">
                     <Filter className="w-3 h-3" />
                     <span>Filter Status:</span>
                   </div>
                   <select
                     value={enquiryStatusFilter}
                     onChange={(e) => setEnquiryStatusFilter(e.target.value as any)}
                     className="bg-subtle border border-premium-border/50 rounded-xl px-6 py-3 text-[11px] font-black text-text outline-none focus:border-accent backdrop-blur-xl uppercase tracking-widest cursor-pointer"
                   >
                     <option value="all" className="bg-primary text-text">All Enquiries</option>
                     <option value="new" className="bg-primary text-text">New</option>
                     <option value="contacted" className="bg-primary text-text">Contacted</option>
                     <option value="resolved" className="bg-primary text-text">Resolved</option>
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
                    <div key={e.id} className="premium-card bg-subtle backdrop-blur-2xl border border-premium-border/50 p-10 rounded-[2.5rem] hover:bg-subtle/70 transition-all group relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-accent/10 transition-colors"></div>
                                             <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 md:gap-10 relative">
                        <div className="flex-grow space-y-4 md:space-y-6">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-3 mb-2">
                                <h4 className="text-xl md:text-2xl font-display font-black text-text italic tracking-tight">{e.name}</h4>
                                <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-[0.2em] italic ${
                                  e.status === 'resolved' ? 'bg-green-500/20 text-green-400 border border-green-500/20' :
                                  e.status === 'contacted' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/20' :
                                  'bg-accent/20 text-accent border border-accent/20'
                                }`}>
                                  {e.status || 'new'}
                                </span>
                              </div>
                              <div className="text-[10px] md:text-xs text-text-muted/60 font-bold uppercase tracking-widest flex flex-wrap items-center gap-2">
                                <span className="hover:text-accent transition-colors cursor-pointer truncate max-w-[200px]">{e.email}</span>
                                <span className="hidden sm:inline opacity-20">|</span>
                                <span className="hover:text-accent transition-colors cursor-pointer">{e.phone}</span>
                              </div>
                            </div>
                            <div className="text-left sm:text-right">
                               <div className="text-[8px] md:text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] mb-1 italic">Ingested On</div>
                               <div className="text-[10px] md:text-xs font-black text-text italic tracking-widest">{new Date(e.date).toLocaleDateString()}</div>
                            </div>
                          </div>

                          <div className="bg-subtle/40 rounded-2xl md:rounded-3xl p-6 md:p-8 italic text-text-muted/80 text-base md:text-lg leading-relaxed border border-premium-border/20 group-hover:text-text transition-colors">
                             "{e.message}"
                          </div>


                          <div className="space-y-3">
                             <div className="flex items-center justify-between">
                               <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic flex items-center">
                                 <MessageSquare className="w-3 h-3 mr-2 text-accent" />
                                 Internal intelligence Note
                               </label>
                               <span className="text-[9px] font-mono text-text-muted/50 uppercase tracking-widest">{(e.adminNote || '').length} bits</span>
                             </div>
                             <textarea
                                placeholder="Record follow-up intelligence here..."
                                value={e.adminNote || ''}
                                onChange={(ev) => handleUpdateEnquiry(e.id, { adminNote: ev.target.value })}
                                className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-sm focus:border-accent outline-none min-h-[100px] resize-y font-medium text-text placeholder:text-text-muted/40 transition-all hover:bg-subtle/40"
                             />
                          </div>
                        </div>

                        <div className="lg:w-56 flex flex-col space-y-3">
                           <div className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] mb-3 italic">Set Classification</div>
                           <button 
                             onClick={() => handleUpdateEnquiry(e.id, { status: 'new' })}
                             className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${e.status === 'new' || !e.status ? 'bg-accent text-primary border-accent' : 'bg-subtle text-text-muted/60 border-premium-border/50 hover:border-accent/40 hover:text-accent'}`}
                           >
                             IDENTIFIED
                           </button>
                           <button 
                             onClick={() => handleUpdateEnquiry(e.id, { status: 'contacted' })}
                             className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${e.status === 'contacted' ? 'bg-blue-600 text-white border-blue-600' : 'bg-subtle text-text-muted/60 border-premium-border/50 hover:border-blue-500/40 hover:text-blue-400'}`}
                           >
                             CONTACTED
                           </button>
                           <button 
                             onClick={() => handleUpdateEnquiry(e.id, { status: 'resolved' })}
                             className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${e.status === 'resolved' ? 'bg-green-600 text-white border-green-600' : 'bg-subtle text-text-muted/60 border-premium-border/50 hover:border-green-500/40 hover:text-green-400'}`}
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
                   <div className="text-center py-32 bg-subtle rounded-[4rem] border border-dashed border-premium-border/30 backdrop-blur-xl">
                     <div className="w-20 h-20 bg-subtle rounded-full flex items-center justify-center mx-auto mb-6">
                       <MessageSquare className="w-10 h-10 text-text-muted/50" />
                     </div>
                     <p className="text-text-muted/70 text-xs font-black uppercase tracking-[0.3em] italic">No intelligence matched current parameters.</p>
                   </div>
                 )}
              </div>
            </div>
          )}

          {activeTab === 'careers' && (
            <div className="">
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-separate border-spacing-0">
                  <thead>
                    <tr className="bg-subtle border-b border-premium-border/50">
                      <th className="px-10 py-8 text-[11px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic border-b border-premium-border/50">Designation</th>
                      <th className="px-10 py-8 text-[11px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic text-center border-b border-premium-border/50">Operation Center</th>
                      <th className="px-10 py-8 text-[11px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic text-center border-b border-premium-border/50">Deployment Status</th>
                      <th className="px-10 py-8 text-[11px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic text-right border-b border-premium-border/50">Command</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-premium-border/30">
                    {jobOpenings.map((jo) => (
                      <tr key={jo.id} className="hover:bg-subtle transition-all duration-300 group">
                        <td className="px-10 py-8">
                          <div className="font-display font-black text-text uppercase italic text-lg tracking-tight group-hover:text-accent transition-colors">{jo.title}</div>
                          <div className="text-[10px] text-text-muted/60 font-bold uppercase tracking-widest mt-1 italic">{jo.type}</div>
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
                               className="p-3 text-text-muted/40 hover:text-accent hover:bg-accent/10 border border-transparent hover:border-accent/20 rounded-xl transition-all"
                             >
                               <Edit2 className="w-4 h-4" />
                             </button>
                             <button 
                               onClick={() => setShowDeleteConfirm({ id: jo.id, type: 'careers' })} 
                               className="p-3 text-text-muted/40 hover:text-red-500 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-xl transition-all"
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

              {/* Mobile Cards */}
              <div className="md:hidden space-y-4 p-4">
                {jobOpenings.map((jo) => (
                  <div key={jo.id} className="bg-subtle/40 border border-premium-border/50 rounded-xl p-6 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-display font-black text-text uppercase italic text-lg tracking-tight">{jo.title}</div>
                        <div className="text-[10px] text-text-muted/60 font-bold uppercase tracking-widest italic">{jo.type} • {jo.department}</div>
                      </div>
                      <button 
                        onClick={() => handleUpdateJobOpening(jo.id, { status: jo.status === 'open' ? 'closed' : 'open' })}
                        className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all border ${
                          jo.status === 'open' 
                          ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                          : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}
                      >
                        {jo.status}
                      </button>
                    </div>
                    <div className="flex justify-end space-x-3 pt-2 border-t border-premium-border/20">
                      <button
                        onClick={() => {
                          setEditingItem(jo);
                          setShowModal(true);
                        }}
                        className="p-3 text-text-muted/60 hover:text-accent bg-background/20 rounded-xl"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setShowDeleteConfirm({ id: jo.id, type: 'careers' })} 
                        className="p-3 text-text-muted/60 hover:text-red-500 bg-background/20 rounded-xl"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              {jobOpenings.length === 0 && (
                <div className="text-center py-20 md:py-32 bg-subtle border-t border-premium-border/50 italic">
                  <p className="text-text-muted/65 text-xs font-black uppercase tracking-widest">No active job listings.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="space-y-6">
              <div className="bg-accent/5 border border-accent/20 rounded-2xl p-6 flex gap-4 mb-4">
                <Info className="w-5 h-5 text-accent shrink-0 mt-1" />
                <div>
                   <div className="text-[10px] font-black text-accent uppercase tracking-widest mb-1 italic">Visibility Protocol</div>
                   <p className="text-[10px] text-gray-400 font-mono leading-relaxed uppercase tracking-tighter">
                     Tracks in <span className="text-text font-black">DRAFT_MODE</span> are secure and invisible to the public. Toggle status to <span className="text-accent font-black underline">LIVE_TRACK</span> to deploy them to the main tracks matrix.
                   </p>
                </div>
              </div>
              <div className="">
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-separate border-spacing-0">
                    <thead>
                      <tr className="bg-subtle border-b border-premium-border/50">
                        <th className="px-10 py-8 text-[11px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic border-b border-premium-border/50">Course Details</th>
                        <th className="px-10 py-8 text-[11px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic text-center border-b border-premium-border/50">Level</th>
                        <th className="px-10 py-8 text-[11px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic text-center border-b border-premium-border/50">Price</th>
                        <th className="px-10 py-8 text-[11px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic text-center border-b border-premium-border/50">Status</th>
                        <th className="px-10 py-8 text-[11px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic text-right border-b border-premium-border/50">Command</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-premium-border/30">
                      {courses.map((course) => (
                        <tr key={course.id} className="hover:bg-subtle transition-all duration-300 group">
                          <td className="px-10 py-8">
                            <div className="flex items-center space-x-4">
                              <img src={course.thumbnail} alt="" className="w-16 h-10 object-cover rounded-lg border border-premium-border/50" />
                              <div>
                                <div className="font-display font-black text-text uppercase italic text-lg tracking-tight group-hover:text-accent transition-colors">{course.title}</div>
                                <div className="text-[10px] text-text-muted/60 font-bold uppercase tracking-widest mt-1 italic">{course.lessonCount || course.totalLessons || (course.lessons || []).length} Lessons • {course.duration}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-10 py-8 text-center">
                            <span className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border ${getLevelStyles(course.level)}`}>
                              {course.level}
                            </span>
                          </td>
                          <td className="px-10 py-8 text-center font-display font-black text-text">
                            {course.isFree || course.price === '0' ? (
                              <span className="text-accent font-bold">FREE</span>
                            ) : (
                              `₹${course.price}`
                            )}
                          </td>
                          <td className="px-10 py-8 text-center">
                            <button 
                              onClick={async () => {
                                const updated = { ...course, isVisible: !(course.isVisible ?? (course as any).published ?? true) };
                                await storage.saveItem(STORAGE_KEYS.COURSES, course.id, updated);
                                setCourses(prev => prev.map(c => c.id === course.id ? updated : c));
                              }}
                              className={`relative inline-flex items-center gap-3 px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 border shadow-lg ${
                                (course.isVisible ?? (course as any).published ?? true) 
                                ? 'bg-accent text-primary border-accent shadow-accent/20 hover:scale-105' 
                                : 'bg-secondary text-text-muted/60 border-premium-border/50 hover:border-text-muted/40 hover:text-text'
                              }`}
                            >
                              <div className={`w-2 h-2 rounded-full ${(course.isVisible ?? (course as any).published ?? true) ? 'bg-primary animate-pulse' : 'bg-text-muted/30'}`} />
                              {(course.isVisible ?? (course as any).published ?? true) ? 'LIVE_TRACK' : 'DRAFT_MODE'}
                            </button>
                          </td>
                          <td className="px-10 py-8 text-right">
                             <div className="flex justify-end space-x-3">
                               <button
                                 onClick={async () => {
                                   setIsSaving(true);
                                   try {
                                     const courses = await storage.get<Course>(STORAGE_KEYS.COURSES, true);
                                     const freshMeta = courses.find(c => c.id === course.id) || course;
                                     const lessons = await storage.getLessons(freshMeta.id);
                                     setEditingItem({ ...freshMeta, lessons });
                                     setShowModal(true);
                                   } finally {
                                     setIsSaving(false);
                                   }
                                 }}
                                 className="p-3 text-text-muted/40 hover:text-accent hover:bg-accent/10 border border-transparent hover:border-accent/20 rounded-xl transition-all"
                               >
                                 <Edit2 className="w-4 h-4" />
                               </button>
                               <button 
                                 onClick={() => setShowDeleteConfirm({ id: course.id, type: 'courses' })} 
                                 className="p-3 text-text-muted/40 hover:text-red-500 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-xl transition-all"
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

                {/* Mobile Cards */}
                <div className="md:hidden space-y-4 p-4">
                  {courses.map((course) => (
                    <div key={course.id} className="bg-subtle/40 border border-premium-border/50 rounded-xl p-6 space-y-4">
                      <div className="flex items-start space-x-4">
                        <img src={course.thumbnail} alt="" className="w-20 h-14 object-cover rounded-lg border border-premium-border/50 shrink-0" />
                        <div className="flex-grow min-w-0">
                          <div className="font-display font-black text-text uppercase italic text-lg tracking-tight truncate">{course.title}</div>
                          <div className="text-[10px] text-text-muted/60 font-bold uppercase tracking-widest italic">{course.duration} • {course.isFree || course.price === '0' ? <span className="text-accent font-black">FREE</span> : `₹${course.price}`}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${getLevelStyles(course.level)}`}>
                          {course.level}
                        </span>
                        <button 
                          onClick={async () => {
                            const updated = { ...course, isVisible: !(course.isVisible ?? (course as any).published ?? true) };
                            await storage.saveItem(STORAGE_KEYS.COURSES, course.id, updated);
                            setCourses(prev => prev.map(c => c.id === course.id ? updated : c));
                          }}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                            (course.isVisible ?? (course as any).published ?? true) 
                            ? 'bg-accent text-primary border-accent' 
                            : 'bg-secondary text-text-muted/60 border-premium-border/50'
                          }`}
                        >
                          {(course.isVisible ?? (course as any).published ?? true) ? 'LIVE' : 'DRAFT'}
                        </button>
                      </div>

                      <div className="flex justify-end space-x-3 pt-2 border-t border-premium-border/20">
                        <button
                          onClick={async () => {
                            setIsSaving(true);
                            try {
                              const courses = await storage.get<Course>(STORAGE_KEYS.COURSES, true);
                              const freshMeta = courses.find(c => c.id === course.id) || course;
                              const lessons = await storage.getLessons(freshMeta.id);
                              setEditingItem({ ...freshMeta, lessons });
                              setShowModal(true);
                            } finally {
                              setIsSaving(false);
                            }
                          }}
                          className="p-3 text-text-muted/60 hover:text-accent bg-background/20 rounded-xl"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setShowDeleteConfirm({ id: course.id, type: 'courses' })} 
                          className="p-3 text-text-muted/60 hover:text-red-500 bg-background/20 rounded-xl"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {courses.length === 0 && (
                  <div className="text-center py-20 md:py-32 bg-subtle border-t border-premium-border/50 italic">
                    <p className="text-text-muted/65 text-xs font-black uppercase tracking-widest">No tracks available.</p>
                  </div>
                )}
              </div>
          </div>
        )}
          </div>
          </div>
        )}
          {activeTab === 'live-feed' && (
            <AdminFeedPanel />
          )}
          {activeTab === 'brokers' && (
            <div className="p-6 md:p-8 space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-display font-black text-text uppercase italic tracking-tight">Active Recommended <span className="text-accent underline underline-offset-4 decoration-accent/20">Brokers</span></h3>
                <div className="text-[9px] font-black text-text-muted/60 uppercase tracking-[0.2em] italic flex items-center">
                  Sequence Optimization Active
                </div>
              </div>

              <div className="space-y-4 md:space-y-6">
                {brokerReferrals.map((broker, idx) => (
                  <div key={broker.id} className={`flex flex-col md:flex-row md:items-center p-6 md:p-8 rounded-xl border transition-all duration-500 group space-y-4 md:space-y-0 ${broker.isVisible ? 'bg-subtle border-premium-border/50 hover:border-accent/40' : 'bg-dark-card/40 border-premium-border/30 opacity-40'}`}>
                    <div className="flex flex-row md:flex-col space-x-4 md:space-x-0 md:space-y-3 mr-0 md:mr-8 justify-center md:justify-start">
                      <button onClick={() => reorderBroker(broker.id, 'up')} disabled={idx === 0} className="text-text-muted/60 hover:text-accent disabled:opacity-0 transition-colors p-2"><ArrowUp className="w-5 h-5" /></button>
                      <button onClick={() => reorderBroker(broker.id, 'down')} disabled={idx === brokerReferrals.length - 1} className="text-text-muted/60 hover:text-accent disabled:opacity-0 transition-colors p-2"><ArrowDown className="w-5 h-5" /></button>
                    </div>
                    {broker.logoUrl && (
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-premium-border/40 bg-black/40 flex items-center justify-center p-1 relative shrink-0">
                        <img src={broker.logoUrl} alt={broker.brokerName} className="w-full h-full object-cover rounded-lg" referrerPolicy="no-referrer" />
                      </div>
                    )}
                    <div className="flex-grow text-center md:text-left md:ml-6">
                      <div className="flex flex-col md:flex-row md:items-center md:space-x-4 mb-2 gap-2">
                        {broker.badge && <span className="inline-block self-center md:self-auto px-3 py-1 rounded-md bg-accent/10 border border-accent/20 text-accent text-[9px] font-black uppercase tracking-[0.2em] italic">{broker.badge}</span>}
                        <h4 className="font-display font-black text-text uppercase italic tracking-tight text-lg md:text-xl group-hover:text-accent transition-colors">{broker.brokerName}</h4>
                        <div className="flex items-center text-amber-400 text-xs justify-center md:justify-start">
                          {Array.from({ length: broker.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-text-muted max-w-2xl mb-1">{broker.description}</p>
                      <a href={broker.referralLink} target="_blank" rel="noopener noreferrer" className="text-[10px] font-mono hover:underline inline-flex items-center text-accent tracking-wider font-bold">
                        <LinkIcon className="w-3.5 h-3.5 mr-1" />
                        {broker.referralLink}
                      </a>
                    </div>
                    <div className="flex items-center justify-center md:justify-end space-x-4">
                      <button onClick={() => toggleBrokerVisibility(broker.id)} className={`p-3 rounded-xl border border-premium-border/20 transition-all ${broker.isVisible ? 'text-accent bg-accent/5 border-accent/20' : 'text-text-muted/60 hover:bg-subtle'}`}>
                        {broker.isVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                      </button>
                      <button onClick={() => { setEditingItem(broker); setShowModal(true); }} className="p-3 text-text-muted/40 hover:text-text hover:bg-subtle border border-premium-border/30 rounded-xl transition-all">
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button onClick={() => setShowDeleteConfirm({ id: broker.id, type: 'brokers' })} className="p-3 text-text-muted/70 hover:text-red-500 hover:bg-red-500/5 border border-premium-border/30 rounded-xl transition-all">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
                {brokerReferrals.length === 0 && (
                  <div className="text-center py-12 bg-subtle/20 border border-dashed border-premium-border/30 rounded-2xl text-[11px] font-black uppercase tracking-[0.4em] text-text-muted/60 italic">
                    No Broker Partners Registered. Click 'Initialize New Node' to build one.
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
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-primary/95 backdrop-blur-2xl"
            ></motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
                className="relative w-full max-w-4xl bg-dark-card border border-premium-border/50 rounded-[2.5rem] p-8 md:p-12 shadow-[0_0_100px_rgba(0,0,0,0.4)] overflow-y-auto max-h-[95vh] premium-scroll text-text"
            >
              <button 
                onClick={() => setShowModal(false)} 
                className="absolute top-10 right-10 p-4 text-text-muted/40 hover:text-accent hover:bg-subtle rounded-2xl transition-all"
              >
                <X className="w-8 h-8" />
              </button>
              
              <div className="mb-14">
                <div className="text-[10px] font-black text-accent uppercase tracking-[0.4em] mb-4 italic">Command Interface</div>
                <h3 className="text-5xl font-display font-black text-text italic tracking-tighter">
                  {editingItem ? 'Intelligence' : 'Initialize'} {
                    activeTab === 'testimonials' ? 'Validation' : 
                    activeTab === 'landing' ? 'Segment' :
                    activeTab === 'about' ? 'Section' :
                    activeTab === 'careers' ? 'Role' : 
                    activeTab === 'courses' ? 'Track' : 
                    activeTab === 'brokers' ? 'Broker' : 'Data'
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
                      const finalData = { ...data, id };
                      await storage.saveItem(STORAGE_KEYS.TESTIMONIALS, id, finalData);
                      
                      setTestimonials(prev => {
                        const exists = prev.find(t => t.id === id);
                        if (exists) return prev.map(t => t.id === id ? finalData : t);
                        return [finalData, ...prev];
                      });

                      setShowModal(false);
                    } catch (e) {
                      console.error(e);
                      alert("Save failed");
                    } finally {
                      setIsSaving(false);
                    }
                  }}
                />
              ) : activeTab === 'courses' ? (
                <CourseForm
                  initialData={editingItem}
                  isSaving={isSaving}
                  onSave={async (data, shouldClose = true) => {
                    if (isSaving) return;
                    setIsSaving(true);
                    try {
                      const id = (editingItem && editingItem.id) || Date.now().toString();
                      const { lessons, ...meta } = data;
                      // Ensure isVisible and order are set
                      const courseMeta = { 
                        ...meta, 
                        id, 
                        isVisible: meta.isVisible !== undefined ? meta.isVisible : (meta.published !== undefined ? meta.published : true),
                        order: meta.order !== undefined ? meta.order : 0,
                        updatedDate: new Date().toISOString(),
                        lessonCount: lessons?.length || 0
                      };
                      // Cleanup published if it exists to keep doc lean
                      if ('published' in courseMeta) delete (courseMeta as any).published;
                      
                      await storage.saveItem(STORAGE_KEYS.COURSES, id, courseMeta);

                      if (lessons && Array.isArray(lessons)) {
                        // Ensure all lessons have IDs and orders correctly assigned
                        const lessonsToSync = lessons.map((lesson, index) => ({
                          ...lesson,
                          id: lesson.id && lesson.id !== '' ? lesson.id : `lesson_${Date.now()}_${Math.random().toString(36).substring(2, 7)}_${index}`,
                          order: lesson.order !== undefined ? lesson.order : index
                        }));

                        await storage.syncLessons(id, lessonsToSync);
                        
                        // Update lists immediately without full refresh
                        const finalCourse = { ...courseMeta, lessons: lessonsToSync };
                        setCourses(prev => {
                          const exists = prev.find(c => c.id === id);
                          if (exists) return prev.map(c => c.id === id ? finalCourse : c);
                          return [finalCourse, ...prev];
                        });

                        if (editingItem?.id === id) {
                           setEditingItem(finalCourse);
                        }
                      } else {
                        const finalCourse = { ...courseMeta, lessons: [] };
                        setCourses(prev => {
                          const exists = prev.find(c => c.id === id);
                          if (exists) return prev.map(c => c.id === id ? finalCourse : c);
                          return [finalCourse, ...prev];
                        });
                      }
                      
                      if (shouldClose) setShowModal(false);
                    } catch (e: any) {
                      console.error(e);
                      let message = "Intelligence Synchronization Failure";
                      try {
                        const errData = JSON.parse(e.message);
                        if (errData.error?.includes('too large') || errData.error?.includes('1,048,576 bytes')) {
                          message = "Data Overload: Course meta exceeds 1MB. Sub-collection logic active, check lesson contents or images.";
                        }
                      } catch (p) {}
                      alert(message);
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
                      const finalData = { ...data, id, postedAt: new Date().toISOString() };
                      await storage.saveItem(STORAGE_KEYS.JOB_OPENINGS, id, finalData);
                      
                      setJobOpenings(prev => {
                        const exists = prev.find(j => j.id === id);
                        if (exists) return prev.map(j => j.id === id ? finalData : j);
                        return [finalData, ...prev];
                      });

                      setShowModal(false);
                    } catch (e) {
                      console.error(e);
                      alert("Save failed");
                    } finally {
                      setIsSaving(false);
                    }
                  }}
                />
              ) : activeTab === 'brokers' ? (
                <BrokerForm
                  initialData={editingItem}
                  isSaving={isSaving}
                  onSave={async (data) => {
                    if (isSaving) return;
                    setIsSaving(true);
                    try {
                      const id = (editingItem && editingItem.id) || Date.now().toString();
                      const finalData = { ...data, id };
                      await storage.saveItem(STORAGE_KEYS.BROKER_REFERRALS, id, finalData);
                      
                      setBrokerReferrals(prev => {
                        const exists = prev.find(b => b.id === id);
                        if (exists) return prev.map(b => b.id === id ? finalData : b).sort((x, y) => x.order - y.order);
                        return [...prev, finalData].sort((x, y) => x.order - y.order);
                      });

                      setShowModal(false);
                    } catch (e) {
                      console.error(e);
                      alert("Save failed");
                    } finally {
                      setIsSaving(false);
                    }
                  }}
                />
              ) : (activeTab === 'landing' || activeTab === 'about') ? (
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
                        
                        setAds(prev => prev.map(a => a.id === id ? data : a));
                        
                        setShowModal(false);
                      } catch (e: any) {
                        console.error(e);
                        let message = "Synchronization Failure";
                        try {
                          const errData = JSON.parse(e.message);
                          if (errData.error?.includes('too large')) {
                            message = "Data Overload: Image too large (>1MB). Please compress manually or use a smaller asset.";
                          }
                        } catch (p) {}
                        alert(message);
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
                          
                          if (isAbout) {
                            setAboutSections(prev => {
                              const exists = prev.find(s => s.id === id);
                              if (exists) return prev.map(s => s.id === id ? sectionData : s);
                              return [...prev, sectionData].sort((a, b) => a.order - b.order);
                            });
                          } else {
                            setLandingSections(prev => {
                              const exists = prev.find(s => s.id === id);
                              if (exists) return prev.map(s => s.id === id ? sectionData : s);
                              return [...prev, sectionData].sort((a, b) => a.order - b.order);
                            });
                          }

                          setShowModal(false);
                        } catch (e: any) {
                          console.error(e);
                          let message = "Synchronization Failure";
                          try {
                            const errData = JSON.parse(e.message);
                            if (errData.error?.includes('too large')) {
                              message = "Data Overload: Section too complex or images too large.";
                            }
                          } catch (p) {}
                          alert(message);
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
              className="absolute inset-0 bg-primary/98 backdrop-blur-3xl"
            ></motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-dark-card border border-premium-border/50 p-10 md:p-12 rounded-[2.5rem] shadow-[0_0_50px_rgba(255,0,0,0.1)] max-w-lg w-full text-center"
            >
              <div className="w-24 h-24 bg-red-500/10 border border-red-500/20 rounded-[2rem] flex items-center justify-center text-red-500 mx-auto mb-10">
                <Trash2 className="w-10 h-10" />
              </div>
              <h3 className="text-3xl font-display font-black text-text mb-4 italic tracking-tighter uppercase tracking-widest">Permanent Erasure</h3>
              <p className="text-text-muted/60 text-sm mb-12 leading-relaxed italic">Are you certain you wish to purge this intelligence from the database? This tactical decision is irreversible.</p>
              <div className="flex space-x-6">
                <button 
                   onClick={() => setShowDeleteConfirm(null)}
                   className="flex-1 px-8 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] bg-subtle text-text-muted/60 hover:bg-subtle/80 hover:text-text border border-premium-border/50 transition-all"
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

      {/* Beautiful institutional notification / toast system */}
      <AnimatePresence>
        {toast.type && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="fixed bottom-6 right-6 z-50 max-w-md w-full p-4 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center space-x-3 bg-dark-card/90 border-premium-border/80"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
              toast.type === 'success' 
                ? 'bg-pool-green/10 text-pool-green border-pool-green/25' 
                : toast.type === 'error'
                ? 'bg-red-500/10 text-red-500 border-red-500/25'
                : 'bg-blue-500/10 text-blue-400 border-blue-500/25'
            }`}>
              {toast.type === 'success' && <Check className="w-5 h-5" />}
              {toast.type === 'error' && <Info className="w-5 h-5 animate-pulse" />}
              {toast.type === 'info' && <Clock className="w-5 h-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <h5 className="text-[8px] font-black uppercase tracking-wider font-mono text-text-muted/65 mb-0.5">
                {toast.type === 'success' ? 'SYSTEM SYNC SUCCESS' : toast.type === 'error' ? 'SYSTEM SYNC ERROR' : 'INTELLIGENCE UPDATE'}
              </h5>
              <p className="text-xs text-text font-bold italic leading-relaxed">{toast.message}</p>
            </div>
            <button 
              onClick={() => setToast({ message: '', type: null })}
              className="text-text-muted/40 hover:text-text transition-colors p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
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
        <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Operational Designation</label>
        <input 
          required 
          value={formData.title} 
          onChange={e => setFormData({ ...formData, title: e.target.value })} 
          className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-8 py-5 text-lg font-black text-text focus:border-accent outline-none backdrop-blur-xl transition-all placeholder:text-text-muted/40" 
          placeholder="e.g. Master Intelligence Strategist" 
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2 text-left">Sector / Department</label>
          <input required value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-sm text-text focus:border-accent outline-none font-bold" placeholder="e.g. Tactical Education" />
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2 text-left">Deployment Type</label>
          <input required value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-sm text-text focus:border-accent outline-none font-bold" placeholder="e.g. Remote / Contract" />
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Mission Parameters (Description)</label>
        <textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-8 py-6 h-48 resize-none font-medium text-text-muted/80 leading-relaxed focus:border-accent outline-none" placeholder="Detail the strategic objectives and requirements for this role..." />
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Initial Deployment Status</label>
        <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as any })} className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-sm font-black text-text focus:border-accent outline-none cursor-pointer uppercase tracking-widest">
          <option value="open" className="bg-dark-card">Active / Recruiting</option>
          <option value="closed" className="bg-dark-card">Inactive / Closed</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="w-full bg-accent text-primary py-6 rounded-2xl font-black uppercase tracking-[0.3em] text-xs hover:bg-text hover:text-primary transition-all disabled:opacity-50 shadow-2xl shadow-accent/10"
      >
        {isSaving ? 'Synchronizing Intelligence...' : (initialData ? 'Update Role Parameters' : 'Deploy New Role')}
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
    animationStyle: 'fade',
    accentColor: initialData?.accentColor || '#22c55e',
    fontFamily: initialData?.fontFamily || 'display'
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
        
        try {
          const path = `landing/media/${Date.now()}_${file.name}`;
          const url = await storage.uploadFile(file, path);
          newMediaItems.push({ id: (Date.now() + Math.random()).toString(), type: 'image', url });
        } catch (err) {
          console.error("Media ingest failed", err);
        }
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

  const handleFileUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert("Please upload an image file.");
      return;
    }

    setIsProcessing(true);
    try {
      const path = `landing/media/${Date.now()}_${file.name}`;
      const url = await storage.uploadFile(file, path);
      updateMedia(index, 'url', url);
    } catch (err: any) {
      console.error("Upload failed", err);
      alert(err?.message || "Upload failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  const renderMediaItems = () => (
    <div className="space-y-8">
      <div className="flex justify-between items-center px-2">
        <h3 className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic">Intelligence Nodes (Media)</h3>
        <div className="flex items-center space-x-6">
           {isProcessing && (
             <div className="flex items-center space-x-3 text-[10px] font-black text-accent animate-pulse">
               <div className="w-1.5 h-1.5 bg-accent rounded-full"></div>
               <span className="tracking-widest">INGESTING ASSETS...</span>
             </div>
           )}
           <label className="text-[10px] font-black text-accent uppercase tracking-widest hover:text-text cursor-pointer flex items-center transition-colors">
             <Upload className="w-3.5 h-3.5 mr-2" />
             BULK INGEST
             <input type="file" multiple accept="image/*" className="hidden" onChange={addBulkMedia} />
           </label>
           <button type="button" onClick={addMedia} className="text-[10px] font-black text-accent uppercase tracking-widest hover:text-text transition-colors flex items-center">
             <Plus className="w-3.5 h-3.5 mr-2" />
             ADD NODE
           </button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {(formData.media || []).map((m: any, i: number) => {
          const isDrive = m.url.includes('drive.google.com') || m.url.includes('docs.google.com');
          const isFirebase = m.url.includes('firebasestorage.googleapis.com');
          const fileId = m.url.match(/\/d\/([^/?\s]+)/)?.[1] || m.url.match(/id=([^&?]+)/)?.[1];
          const isBase64 = m.url.startsWith('data:image');
          
          let previewUrl = m.url;
          if (isDrive && fileId) {
            previewUrl = `https://drive.google.com/uc?id=${fileId}`;
          }

          return (
            <div key={m.id} className="p-8 bg-subtle/50 rounded-[2.5rem] border border-premium-border/50 flex flex-col space-y-6 backdrop-blur-2xl relative group overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                <div className="text-6xl font-black italic tracking-tighter text-text">#{i + 1}</div>
              </div>
              
              <div className="flex items-center space-x-6 relative z-10">
                <div className="w-40 h-40 bg-subtle/60 border border-premium-border/50 rounded-3xl flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner relative group/img cursor-pointer">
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
                        <Video className="w-12 h-12 text-text" />
                        <span className="text-[8px] font-black uppercase tracking-widest">No Stream Source</span>
                      </div>
                   )}
                   <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={(e) => handleFileUpload(i, e)} />
                </div>
                <div className="flex-grow space-y-5">
                   <div className="space-y-2">
                     <label className="text-[9px] font-black text-text-muted/60 uppercase tracking-[0.3em] px-1 italic">Asset Archetype</label>
                     <div className="flex gap-3">
                       <select 
                         value={m.type} 
                         onChange={e => updateMedia(i, 'type', e.target.value)} 
                         className="flex-1 bg-subtle/40 text-[10px] p-4 rounded-xl border border-premium-border/50 font-black text-text uppercase tracking-widest outline-none focus:border-accent transition-all cursor-pointer"
                       >
                          <option value="image" className="bg-primary text-text">STATIC_ASSET</option>
                          <option value="video" className="bg-primary text-text">VIDEO_STREAM</option>
                       </select>
                     </div>
                   </div>
                   <div className="space-y-2">
                     <label className="text-[9px] font-black text-text-muted/60 uppercase tracking-[0.3em] px-1 italic">Protocol Link (URL)</label>
                     <div className="relative group/input">
                       <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted/60 group-hover/input:text-accent transition-colors" />
                       <input 
                         value={m.url} 
                         onChange={e => updateMedia(i, 'url', e.target.value)} 
                         className="w-full bg-subtle/40 text-[10px] pl-12 pr-4 py-4 rounded-xl border border-premium-border/50 font-mono text-text/60 focus:text-accent focus:border-accent outline-none shadow-inner transition-all" 
                         placeholder={m.type === 'image' ? "https://..." : "YouTube/Direct Stream..."} 
                       />
                     </div>
                   </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-premium-border/10 relative z-10">
                 <div className="flex space-x-3">
                    <button type="button" onClick={() => reorderMedia(i, 'up')} disabled={i === 0} className="p-3 bg-subtle/20 border border-premium-border/30 text-text-muted/60 hover:text-accent hover:border-accent hover:bg-accent/10 rounded-xl disabled:opacity-20 transition-all active:scale-90">
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => reorderMedia(i, 'down')} disabled={i === (formData.media || []).length - 1} className="p-3 bg-subtle/20 border border-premium-border/30 text-text-muted/60 hover:text-accent hover:border-accent hover:bg-accent/10 rounded-xl disabled:opacity-20 transition-all active:scale-90">
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        const list = [...formData.media];
                        list.splice(i, 1);
                        setFormData({ ...formData, media: list });
                      }}
                      className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-primary rounded-xl transition-all active:scale-90"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                 </div>
                 
                 <div className="flex items-center space-x-4">
                    {(isDrive || isFirebase) && (
                      <div className="flex items-center space-x-3 text-[8px] font-black text-blue-400 bg-blue-500/5 px-4 py-2 rounded-full border border-blue-500/20 uppercase tracking-[0.2em] italic">
                        <LinkIcon className="w-3 h-3" />
                        <span>{isFirebase ? 'CLOUD_STORAGE' : 'DRIVE_SYNC'}</span>
                      </div>
                    )}
                    {isBase64 && (
                      <div className="flex items-center space-x-3 text-[8px] font-black text-emerald-400 bg-emerald-500/5 px-4 py-2 rounded-full border border-emerald-500/20 uppercase tracking-[0.2em] italic">
                        <Check className="w-3 h-3" />
                        <span>LOCAL_LEGACY</span>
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
          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic px-2">Segment Classification</label>
          <select 
            value={formData.type} 
            onChange={e => setFormData({ ...formData, type: e.target.value })}
            className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 font-black text-text focus:border-accent outline-none backdrop-blur-xl transition-all"
          >
            <option value="hero" className="bg-dark-card">Primary Hero Segment</option>
            <option value="features" className="bg-dark-card">Intelligence Modules (Features)</option>
            <option value="testimonials" className="bg-dark-card">Validation Proofs (Testimonials)</option>
            <option value="cta" className="bg-dark-card">Tactical Banner (CTA)</option>
            <option value="stats" className="bg-dark-card">Performance Metrics (Stats)</option>
            <option value="custom" className="bg-dark-card">Custom Intelligence Node</option>
          </select>
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic px-2">Motion Archetype</label>
          <select 
            value={formData.animationStyle} 
            onChange={e => setFormData({ ...formData, animationStyle: e.target.value })}
            className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-[11px] font-black text-text focus:border-accent outline-none backdrop-blur-xl uppercase tracking-widest"
          >
            <option value="slider" className="bg-dark-card">Cyclical Slider</option>
            <option value="fade" className="bg-dark-card">Ethereal Fade</option>
            <option value="auto-scroll" className="bg-dark-card">Persistent Scroll</option>
            <option value="manual" className="bg-dark-card">User Command Only</option>
          </select>
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic px-2">Visual Accent Color</label>
          <div className="flex items-center space-x-4 bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 backdrop-blur-xl">
             <input 
               type="color" 
               value={formData.accentColor} 
               onChange={e => setFormData({ ...formData, accentColor: e.target.value })}
               className="w-10 h-10 bg-transparent rounded-lg cursor-pointer border-none"
             />
             <input 
               type="text" 
               value={formData.accentColor} 
               onChange={e => setFormData({ ...formData, accentColor: e.target.value })}
               className="flex-grow bg-transparent text-[11px] font-mono text-text outline-none uppercase tracking-widest"
               placeholder="#HEX_CODE"
             />
          </div>
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic px-2">Typography Protocol</label>
          <select 
            value={formData.fontFamily} 
            onChange={e => setFormData({ ...formData, fontFamily: e.target.value as any })}
            className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-[11px] font-black text-text focus:border-accent outline-none backdrop-blur-xl uppercase tracking-widest"
          >
            <option value="display" className="bg-dark-card font-display">DISPLAY_MATRIX (Space Grotesk)</option>
            <option value="sans" className="bg-dark-card font-sans">SANS_INTELLIGENCE (Inter)</option>
            <option value="mono" className="bg-dark-card font-mono">MONO_ANALYTICS (JetBrains)</option>
            <option value="body" className="bg-dark-card font-body">BODY_NARRATIVE (System)</option>
          </select>
        </div>
        {(formData.type === 'hero' || formData.type === 'cta') && (
          <div className="col-span-2 space-y-5">
            <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic px-2 block">Structural Configuration (Layout)</label>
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
                    ? 'border-accent bg-accent/10 ring-2 ring-accent/50 text-text shadow-[0_0_30px_rgba(255,215,0,0.1)]' 
                    : 'border-premium-border/50 bg-subtle text-text-muted/40 hover:border-premium-border hover:bg-subtle/80'
                  }`}
                >
                  <div className={`w-full aspect-video rounded-xl border border-premium-border/50 mb-4 relative overflow-hidden bg-dark-card ${
                    opt.id === 'side-by-side' ? '' : 
                    opt.id === 'split-reversed' ? '' :
                    opt.id === 'centered' ? '' : 'bg-accent/5'
                  }`}>
                    {opt.id === 'side-by-side' && (
                      <div className="flex h-full">
                        <div className="w-1/2 p-2 flex flex-col justify-center space-y-1"><div className="w-full h-1 bg-text-muted/10 rounded-full"/><div className="w-2/3 h-1 bg-text-muted/10 rounded-full"/></div>
                        <div className="w-1/2 bg-text-muted/5 border-l border-premium-border/50"/>
                      </div>
                    )}
                    {opt.id === 'split-reversed' && (
                      <div className="flex flex-row-reverse h-full">
                        <div className="w-1/2 p-2 flex flex-col justify-center space-y-1"><div className="w-full h-1 bg-text-muted/10 rounded-full"/><div className="w-2/3 h-1 bg-text-muted/10 rounded-full"/></div>
                        <div className="w-1/2 bg-text-muted/5 border-r border-premium-border/50"/>
                      </div>
                    )}
                    {opt.id === 'centered' && (
                      <div className="flex flex-col h-full items-center justify-center p-2 space-y-2">
                        <div className="w-1/2 h-1 bg-text-muted/10 rounded-full"/>
                        <div className="w-2/3 h-2 bg-text-muted/20 rounded-full"/>
                      </div>
                    )}
                    {opt.id === 'fullscreen-bg' && (
                      <div className="flex h-full items-center justify-center bg-accent/20">
                        <div className="w-1/2 h-1 bg-text/20 rounded-full"/>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] italic group-hover:text-text-muted/80 transition-colors">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-8 bg-subtle p-8 md:p-10 rounded-[2.5rem] border border-premium-border/50 backdrop-blur-3xl shadow-2xl overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
          <Layers className="w-64 h-64 text-text" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
          <div className="space-y-4">
            <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em] italic px-6 block text-left">Primary Tactical Heading</label>
            <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-dark-card border border-premium-border/50 rounded-3xl px-10 py-6 text-xl font-black text-text focus:border-accent outline-none transition-all placeholder:text-text-muted/30 shadow-inner backdrop-blur-xl" placeholder="CORE HEADLINE..." />
          </div>
          <div className="space-y-4">
            <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em] italic px-6 block text-left">Cognitive Context Sub-text</label>
            <input value={formData.subtitle} onChange={e => setFormData({ ...formData, subtitle: e.target.value })} className="w-full bg-dark-card border border-premium-border/50 rounded-3xl px-10 py-6 text-base font-bold text-text/60 focus:border-accent outline-none transition-all placeholder:text-text-muted/30 shadow-inner backdrop-blur-xl" placeholder="SUPPORTING NARRATIVE..." />
          </div>
        </div>
        <div className="space-y-4 relative z-10">
          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em] italic px-6 block">Operational Flow / Narrative Core</label>
          <textarea 
            value={formData.description} 
            onChange={e => setFormData({ ...formData, description: e.target.value })} 
            className="w-full bg-dark-card border border-premium-border/50 rounded-[3rem] px-10 py-10 h-56 resize-none focus:border-accent outline-none text-lg text-text-muted/60 leading-relaxed font-body shadow-inner backdrop-blur-xl" 
            placeholder={formData.type === 'stats' ? "Format: 2000+ Personnel | 50+ Mentors | 0.82 Precision" : "Enter tactical content here..."}
          />
          {formData.type === 'stats' && (
            <div className="flex items-center space-x-3 mt-4 px-6 opacity-30">
               <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse"></div>
               <p className="text-[9px] text-text font-black uppercase tracking-[0.4em] italic">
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
            <h4 className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic flex items-center">
              <LinkIcon className="w-3.5 h-3.5 mr-2" />
              Strategic Call to Action Buttons
            </h4>
            <button type="button" onClick={addButton} className="text-[10px] font-black text-accent uppercase tracking-widest hover:text-text transition-colors">+ Add Button</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {(formData.buttons || []).map((b: any, i: number) => (
              <div key={b.id} className="p-10 bg-subtle/50 rounded-[3rem] border border-premium-border/50 flex flex-col space-y-8 backdrop-blur-2xl relative group overflow-hidden shadow-2xl">
                 <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
                    <LinkIcon className="w-32 h-32 text-text italic" />
                 </div>
                 
                 <div className="grid grid-cols-1 gap-8 relative z-10">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em] italic px-4">Tactical Label</label>
                      <input 
                        value={b.label} 
                        onChange={e => updateButton(i, 'label', e.target.value)} 
                        className="w-full bg-subtle/40 p-5 rounded-2xl border border-premium-border/50 text-[11px] font-black text-text focus:border-accent outline-none shadow-inner transition-all placeholder:text-text-muted/5" 
                        placeholder="e.g. JOIN PROTOCOL..." 
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em] italic px-4">Redirect Endpoint (URL)</label>
                      <div className="relative group/input">
                        <LinkIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted/60 group-hover/input:text-accent transition-colors" />
                        <input 
                          value={b.link} 
                          onChange={e => updateButton(i, 'link', e.target.value)} 
                          className="w-full bg-subtle/40 pl-16 pr-8 py-5 rounded-2xl border border-premium-border/50 text-[11px] font-mono text-text/60 focus:text-accent focus:border-accent outline-none shadow-inner transition-all" 
                          placeholder="https://..." 
                        />
                      </div>
                    </div>
                 </div>

                 <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-premium-border/5 relative z-10">
                    <div className="flex bg-subtle/40 p-1.5 rounded-2xl border border-premium-border/50 w-full sm:w-auto">
                       <button 
                         type="button" 
                         onClick={() => updateButton(i, 'variant', 'primary')} 
                         className={`flex-1 sm:flex-none px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all italic ${
                           b.variant === 'primary' 
                           ? 'bg-accent text-primary shadow-[0_0_20px_rgba(34,197,94,0.3)]' 
                           : 'text-text-muted/60 hover:text-text-muted/80'
                         }`}
                       >
                         Primary
                       </button>
                       <button 
                         type="button" 
                         onClick={() => updateButton(i, 'variant', 'outline')} 
                         className={`flex-1 sm:flex-none px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all italic ${
                           b.variant === 'outline' 
                           ? 'bg-text-muted/10 text-text shadow-[0_0_20px_rgba(255,255,255,0.05)]' 
                           : 'text-text-muted/60 hover:text-text-muted/80'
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
                      className="w-full sm:w-auto px-8 py-4 bg-red-500/10 text-red-500 border border-red-500/20 rounded-2xl hover:bg-red-500 hover:text-primary font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 italic"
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
          ? 'bg-primary/10 text-text-muted/20 cursor-not-allowed border border-premium-border/5' 
          : 'bg-accent text-primary hover:bg-text hover:text-primary transition-all shadow-accent/20'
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
          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em] italic px-6 block">Intelligence Source (Name)</label>
          <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-subtle border border-premium-border/10 rounded-3xl px-10 py-6 text-xl font-black text-text focus:border-accent outline-none shadow-inner transition-all placeholder:text-text-muted/5" placeholder="OPERATOR NAME..." />
        </div>
        <div className="space-y-4">
          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em] italic px-6 block text-left">Sector Origin (Location)</label>
          <input required value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} className="w-full bg-subtle border border-premium-border/10 rounded-3xl px-10 py-6 text-base font-bold text-text/60 focus:border-accent outline-none shadow-inner transition-all placeholder:text-text-muted/5" placeholder="e.g. Bangalore Sector" />
        </div>
      </div>
      <div className="space-y-4">
        <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em] italic px-6 block">Validation Level (Rating 1-5)</label>
        <div className="flex items-center space-x-4 bg-subtle p-10 rounded-3xl border border-premium-border/10 shadow-inner backdrop-blur-xl">
           {[1, 2, 3, 4, 5].map(star => (
             <button
               key={star}
               type="button"
               onClick={() => setFormData({ ...formData, rating: star })}
               className={`w-16 h-16 rounded-[2rem] flex items-center justify-center transition-all relative group/star active:scale-90 ${
                 formData.rating >= star 
                 ? 'bg-accent text-primary shadow-[0_0_30px_rgba(34,197,94,0.4)]' 
                 : 'bg-subtle text-text-muted/50 hover:bg-subtle/80'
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
        <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em] italic px-6 block">Intelligence Feedback (Review)</label>
        <textarea required value={formData.review} onChange={e => setFormData({ ...formData, review: e.target.value })} className="w-full bg-subtle border border-premium-border/10 rounded-[3rem] px-10 py-10 h-64 resize-none focus:border-accent outline-none text-text-muted/60 leading-relaxed font-body italic text-lg shadow-inner" placeholder="Share the tactical results..." />
      </div>
      <button 
        type="submit" 
        disabled={isSaving}
        className={`w-full mt-10 py-8 rounded-[2.5rem] font-black uppercase tracking-[0.4em] text-[11px] shadow-2xl transition-all flex items-center justify-center space-x-6 italic shadow-accent/20 ${
          isSaving 
          ? 'bg-subtle text-text/20 cursor-not-allowed border border-premium-border/5' 
          : 'bg-accent text-primary hover:bg-text hover:text-primary transition-all shadow-accent/20'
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

function AdvertisementForm({ initialData, onSave, isSaving: isParentSaving }: { initialData: any, onSave: (data: any) => void, isSaving: boolean }) {
  const [isUploading, setIsUploading] = useState(false);
  const isSaving = isParentSaving || isUploading;
  const [formData, setFormData] = useState(initialData || {
    type: 'banner',
    url: '',
    redirectLink: '',
    placement: 'top',
    isVisible: true,
    order: 0
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert("Please upload an image file.");
      return;
    }

    setIsUploading(true);
    try {
      const path = `ads/${Date.now()}_${file.name}`;
      const url = await storage.uploadFile(file, path);
      setFormData({ ...formData, url });
    } catch (err: any) {
      console.error("Upload failed", err);
      alert(err?.message || "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic px-2">Campaign Class</label>
          <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 font-black text-text focus:border-accent outline-none backdrop-blur-xl transition-all">
            <option value="banner" className="bg-primary text-text">STATIC BRAND ASSET</option>
            <option value="video" className="bg-primary text-text">DYNAMIC VIDEO STREAM</option>
          </select>
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic px-2">Strategic Placement</label>
          <select value={formData.placement} onChange={e => setFormData({ ...formData, placement: e.target.value as any })} className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 font-black text-text focus:border-accent outline-none backdrop-blur-xl">
            <option value="top" className="bg-primary text-text">Tactical Top Bar</option>
            <option value="sidebar" className="bg-primary text-text">Peripheral Sidebar</option>
            <option value="inline" className="bg-primary text-text">Embedded (Articles)</option>
            <option value="popup" className="bg-primary text-text">Direct Modal Inbound</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic px-2 block text-center">Visual Intelligence Source</label>
        <div className="flex items-center space-x-6">
           {formData.type === 'banner' && (
             <label className="w-32 h-32 bg-subtle rounded-[2rem] flex items-center justify-center cursor-pointer hover:bg-subtle/80 transition-all border border-premium-border/10 overflow-hidden relative group shrink-0 shadow-2xl backdrop-blur-xl">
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
                <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text/20" />
                 <input 
                  value={formData.url} 
                  onChange={e => setFormData({ ...formData, url: e.target.value })} 
                  className="w-full bg-subtle border border-premium-border/10 rounded-2xl pl-12 pr-6 py-4 text-xs font-mono text-text/40 focus:text-accent outline-none focus:border-accent transition-all" 
                  placeholder="Direct Coordinate (URL)..." 
                />
             </div>
             <div className="relative">
                <MonitorPlay className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text/20" />
                <input 
                  value={formData.redirectLink} 
                  onChange={e => setFormData({ ...formData, redirectLink: e.target.value })} 
                  className="w-full bg-subtle border border-premium-border/10 rounded-2xl pl-12 pr-6 py-4 text-xs font-mono text-text/40 focus:text-accent outline-none focus:border-accent transition-all" 
                  placeholder="Target Redirect Link..." 
                />
             </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="flex items-center space-x-6 bg-subtle p-6 rounded-3xl border border-premium-border/10 backdrop-blur-xl">
          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic">Operational Status</label>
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
          <label className="text-[10px] font-black text-text-muted/60 uppercase tracking-[0.3em] italic px-2">Deployment Sequence (Order)</label>
          <input 
            type="number" 
            value={formData.order} 
            onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) })} 
            className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-8 py-4 font-black text-text focus:border-accent outline-none backdrop-blur-xl" 
          />
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isSaving}
        className={`w-full py-6 rounded-3xl font-black uppercase tracking-[0.4em] text-[11px] shadow-2xl transition-all flex items-center justify-center space-x-4 italic shadow-accent/20 ${
          isSaving 
          ? 'bg-primary/10 text-text-muted/20 cursor-not-allowed border border-premium-border/5' 
          : 'bg-accent text-primary hover:bg-text hover:text-primary transition-all shadow-accent/20'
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

function CourseForm({ initialData, onSave, isSaving: isParentSaving }: { initialData: any, onSave: (data: any, shouldClose?: boolean) => void, isSaving: boolean }) {
  const [isUploading, setIsUploading] = useState(false);
  const isSaving = isParentSaving || isUploading;

  const getInitialFormData = (data: any) => {
    if (!data) {
      return {
        title: '',
        shortDescription: '',
        fullDescription: '',
        thumbnail: '',
        price: '',
        level: 'BEGINNER',
        totalLessons: 0,
        duration: '',
        instructor: 'TradePool HQ',
        lessons: [],
        isVisible: true,
        isFree: false,
        order: 0
      };
    }
    const isFree = data.isFree || data.price === '0' || data.price === 0;
    return {
      isFree,
      ...data,
      price: isFree ? '0' : data.price
    };
  };

  const [formData, setFormData] = useState<Partial<Course>>(() => getInitialFormData(initialData));

  const [editingLessonIndex, setEditingLessonIndex] = useState<number | null>(null);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [newLesson, setNewLesson] = useState<Lesson>({
    id: '',
    title: '',
    description: '',
    type: 'VIDEO',
    content: '',
    videoUrl: '',
    duration: '',
    order: 0
  });
  const [activeStep, setActiveStep] = useState<'details' | 'curriculum'>('details');
  const [dataSize, setDataSize] = useState(0);
  const lastInitialDataId = useRef<string | null>(null);

  useEffect(() => {
    if (initialData) {
      const isNewCourse = initialData.id !== lastInitialDataId.current;
      const justGotLessons = lastInitialDataId.current === initialData.id && 
                            (initialData.lessons?.length || 0) > 0 && 
                            (formData.lessons?.length || 0) === 0;
                            
      if (isNewCourse || justGotLessons) {
        lastInitialDataId.current = initialData.id;
        setFormData(getInitialFormData(initialData));
      }
    }
  }, [initialData]);

  useEffect(() => {
    // Only metadata counts towards the course document limit now
    const { lessons, ...meta } = formData;
    let safeString = '';
    try {
      const cache = new Set();
      safeString = JSON.stringify(meta, (key, value) => {
        if (typeof value === 'object' && value !== null) {
          if (cache.has(value)) {
            return; // discard circular references
          }
          cache.add(value);
        }
        return value;
      });
    } catch (e) {
      console.warn("Circular reference detected in metadata stringification", e);
      safeString = '';
    }
    setDataSize(safeString.length);
  }, [formData]);

  const addLesson = () => {
    setEditingLessonIndex(null);
    setShowLessonModal(true);
  };

  const editLesson = (index: number) => {
    setEditingLessonIndex(index);
    setShowLessonModal(true);
  };

  const removeLesson = async (index: number) => {
    const newLessons = [...(formData.lessons || [])];
    const removedLesson = newLessons[index];
    newLessons.splice(index, 1);
    const updatedData = { ...formData, lessons: newLessons, totalLessons: newLessons.length };
    setFormData(updatedData);
    
    // Explicitly call onSave to persist changes immediately
    if (initialData?.id) {
      if (removedLesson.id) {
        try {
          setIsUploading(true);
          await storage.deleteLesson(initialData.id, removedLesson.id);
        } catch (err) {
          console.error("Failed to delete lesson document", err);
        } finally {
          setIsUploading(false);
        }
      }
      onSave(updatedData, false);
    }
  };

  const handleLessonSave = (lessonData: Lesson) => {
    const lessons = [...(formData.lessons || [])];
    if (editingLessonIndex !== null) {
      lessons[editingLessonIndex] = lessonData;
    } else {
      lessons.push({ ...lessonData, order: lessons.length });
    }
    const updatedData = { ...formData, lessons, totalLessons: lessons.length };
    setFormData(updatedData);
    setShowLessonModal(false);
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert("Please upload an image file.");
      return;
    }

    setIsUploading(true);
    try {
      const path = `courses/thumbnails/${Date.now()}_${file.name}`;
      const url = await storage.uploadFile(file, path);
      const updatedData = { ...formData, thumbnail: url };
      setFormData(updatedData);
    } catch (err: any) {
      console.error("Thumbnail upload failed", err);
      alert(err?.message || "Failed to upload thumbnail.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-12">
      <div className="flex flex-col items-center gap-1 mb-2">
        <div className={`h-1 w-full max-w-md rounded-full bg-gray-800 overflow-hidden`}>
          <div 
            className={`h-full transition-all duration-500 ${dataSize > 900000 ? 'bg-red-500' : dataSize > 700000 ? 'bg-yellow-500' : 'bg-accent'}`}
            style={{ width: `${Math.min(100, (dataSize / 1048576) * 100)}%` }}
          />
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[9px] font-mono uppercase ${dataSize > 900000 ? 'text-red-500 animate-pulse' : 'text-text-muted/60'}`}>
            Intelligence Footprint: {Math.round(dataSize / 1024)}KB
          </span>
          {dataSize > 1000000 && (
             <span className="text-[9px] text-yellow-500 font-bold uppercase animate-pulse">Large Payload Detected</span>
          )}
        </div>
      </div>

      <div className="flex items-center bg-subtle p-2 rounded-2xl border border-premium-border/50 max-w-md mx-auto">
        <button 
          onClick={() => setActiveStep('details')}
          className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeStep === 'details' ? 'bg-accent text-primary shadow-lg' : 'text-text-muted hover:text-text'}`}
        >
          Track Parameters
        </button>
        <button 
          onClick={() => setActiveStep('curriculum')}
          className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeStep === 'curriculum' ? 'bg-accent text-primary shadow-lg' : 'text-text-muted hover:text-text'}`}
        >
          Curriculum Data ({formData.lessons?.length || 0})
        </button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-10">
        {activeStep === 'details' ? (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-10"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Track Identity (Title)</label>
                  <div className="relative">
                    <BookOpen className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-accent opacity-50" />
                    <input 
                      required 
                      value={formData.title} 
                      onChange={e => setFormData({ ...formData, title: e.target.value })} 
                      className="w-full bg-subtle border border-premium-border/50 rounded-2xl pl-16 pr-8 py-5 text-xl font-black text-text focus:border-accent outline-none transition-all placeholder:text-text-muted/40" 
                      placeholder="e.g. SMC & Institutional Orderflow" 
                    />
                  </div>
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Access Protocol (Pricing Status)</label>
                  <div className="flex bg-secondary border border-premium-border/50 rounded-2xl p-1.5 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, isFree: true, price: '0' }))}
                      className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${formData.isFree ? 'bg-accent text-primary shadow-lg' : 'text-text-muted hover:text-text bg-transparent'}`}
                    >
                      FREE_ACCESS
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, isFree: false, price: prev.price === '0' ? '' : prev.price }))}
                      className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!formData.isFree ? 'bg-accent text-primary shadow-lg' : 'text-text-muted hover:text-text bg-transparent'}`}
                    >
                      PAID_LICENSING
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Operation Level</label>
                    <select 
                      value={formData.level} 
                      onChange={e => setFormData({ ...formData, level: e.target.value as CourseLevel })}
                      className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-xs font-black text-text focus:border-accent outline-none uppercase tracking-widest cursor-pointer"
                    >
                      <option value="BEGINNER">BEGINNER</option>
                      <option value="INTERMEDIATE">INTERMEDIATE</option>
                      <option value="ADVANCED">ADVANCED</option>
                      <option value="PROFESSIONAL">PROFESSIONAL</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Value Exchange (Price INR)</label>
                    <div className="relative">
                      <span className={`absolute left-6 top-1/2 -translate-y-1/2 font-black ${formData.isFree ? 'text-accent/30' : 'text-accent'}`}>₹</span>
                      <input 
                        required 
                        disabled={formData.isFree}
                        type="number"
                        value={formData.isFree ? '0' : formData.price} 
                        onChange={e => setFormData({ ...formData, price: e.target.value })} 
                        className={`w-full border rounded-2xl pl-12 pr-6 py-4 text-sm font-black outline-none transition-all ${
                          formData.isFree 
                          ? 'bg-subtle/30 border-premium-border/30 text-text-muted/40 cursor-not-allowed select-none' 
                          : 'bg-subtle border-premium-border/50 text-text focus:border-accent'
                        }`}
                        placeholder={formData.isFree ? '0' : 'Price'} 
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Temporal Scope (Duration)</label>
                  <div className="relative">
                    <Clock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted/40" />
                    <input 
                      required 
                      value={formData.duration} 
                      onChange={e => setFormData({ ...formData, duration: e.target.value })} 
                      className="w-full bg-subtle border border-premium-border/50 rounded-2xl pl-14 pr-6 py-4 text-sm font-bold text-text focus:border-accent outline-none" 
                      placeholder="e.g. 12 Hours 30 Mins" 
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Visual ID (Thumbnail)</label>
                  <div className="relative group aspect-video rounded-3xl overflow-hidden border-2 border-dashed border-premium-border/50 hover:border-accent/40 bg-subtle/40 transition-all cursor-pointer">
                    {formData.thumbnail ? (
                      <>
                        <img src={formData.thumbnail} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center backdrop-blur-sm">
                          <div className="p-4 bg-white/10 rounded-full backdrop-blur-md border border-white/20">
                            <Camera className="w-8 h-8 text-accent" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 text-text-muted/40">
                        <div className="w-16 h-16 rounded-full bg-subtle flex items-center justify-center border border-premium-border/50">
                          <ImageIcon className="w-8 h-8" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest italic text-accent">INGEST_THUMBNAIL.EXE</span>
                      </div>
                    )}
                    <input type="file" accept="image/*" onChange={handleThumbnailUpload} className="absolute inset-0 opacity-0 cursor-pointer" title="Upload thumbnail" />
                  </div>
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Operational Protocol (Short Description)</label>
                  <textarea 
                    required 
                    value={formData.shortDescription} 
                    onChange={e => setFormData({ ...formData, shortDescription: e.target.value })} 
                    className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 h-24 resize-none text-sm text-text-muted/60 focus:border-accent outline-none italic leading-relaxed" 
                    placeholder="Provide a condensed summary for the grid view..." 
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2 text-left block">Curriculum Roadmap (Full Narrative)</label>
              <textarea 
                required 
                value={formData.fullDescription} 
                onChange={e => setFormData({ ...formData, fullDescription: e.target.value })} 
                className="w-full bg-subtle border border-premium-border/50 rounded-[2.5rem] px-10 py-10 h-64 resize-none text-lg text-text-muted/80 focus:border-accent outline-none leading-relaxed font-body italic" 
                placeholder="Detail the complete learning objective, phase structure, and tactical outcomes..." 
              />
            </div>
            
            <div className="flex justify-center">
               <button 
                 type="button"
                 onClick={() => setActiveStep('curriculum')}
                 className="px-12 py-5 bg-subtle border border-accent/20 rounded-2xl text-[11px] font-black text-accent uppercase tracking-[0.4em] hover:bg-accent/10 transition-all flex items-center gap-4 italic"
               >
                 Initialize Curriculum Segment
                 <ArrowDown className="w-4 h-4 animate-bounce" />
               </button>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="bg-accent/5 border border-accent/20 rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between gap-8 group">
              <div className="space-y-3 text-center md:text-left">
                 <h4 className="text-3xl font-display font-black text-text italic tracking-tighter uppercase">Curriculum <span className="text-accent underline underline-offset-8 decoration-accent/20">Matrix</span></h4>
                 <p className="text-xs text-text-muted font-bold uppercase tracking-widest opacity-60">Aggregate Lessons: {formData.lessons?.length || 0} / Sequence Stability Active</p>
              </div>
              <button 
                type="button"
                onClick={addLesson}
                className="px-10 py-6 bg-accent text-primary rounded-2xl text-[11px] font-black uppercase tracking-[0.4em] hover:scale-105 transition-all flex items-center gap-4 italic shadow-[0_0_30px_rgba(34,197,94,0.2)]"
              >
                <Plus className="w-5 h-5" />
                <span>Initialize Lesson Segment</span>
              </button>
            </div>

            <div className="space-y-6">
              {(formData.lessons || []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((lesson, idx) => (
                <div key={lesson.id || idx} className="flex flex-col md:flex-row items-center p-8 bg-subtle/40 border border-premium-border/30 rounded-[2.5rem] group hover:border-accent/30 transition-all gap-8 backdrop-blur-xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-premium-grid opacity-5 pointer-events-none"></div>
                  
                  <div className="w-20 h-20 bg-dark-card border border-premium-border/50 rounded-3xl flex items-center justify-center font-display font-black text-3xl text-accent mr-2 shadow-inner shrink-0 italic">
                    {idx + 1}
                  </div>
                  
                  <div className="flex-grow space-y-3 relative z-10 text-center md:text-left">
                    <h5 className="text-2xl font-display font-black text-text uppercase italic tracking-tight group-hover:text-accent transition-colors truncate max-w-lg">{lesson.title}</h5>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 text-[10px] font-black text-text-muted/50 uppercase tracking-[0.3em] italic">
                      <span className="flex items-center gap-3 bg-secondary px-4 py-2 rounded-full border border-premium-border/50">
                         {lesson.type === 'VIDEO' ? <Video className="w-4 h-4 text-accent" /> : <Layers className="w-4 h-4 text-accent" />}
                         <span>{lesson.type}</span>
                      </span>
                      {lesson.duration && (
                        <span className="flex items-center gap-3 bg-secondary px-4 py-2 rounded-full border border-premium-border/50">
                           <Clock className="w-4 h-4 text-accent" />
                           <span>{lesson.duration}</span>
                        </span>
                      )}
                      {(lesson.additionalImages?.length || 0) > 0 && (
                        <span className="flex items-center gap-3 bg-secondary px-4 py-2 rounded-full border border-premium-border/50">
                           <ImageIcon className="w-4 h-4 text-accent" />
                           <span>{lesson.additionalImages?.length} Artifacts</span>
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 relative z-10">
                    <button type="button" onClick={() => editLesson(idx)} className="p-4 bg-subtle hover:bg-accent/10 text-text-muted hover:text-accent rounded-2xl border border-premium-border/50 hover:border-accent/40 transition-all shadow-lg active:scale-95"><Edit2 className="w-5 h-5" /></button>
                    <button type="button" onClick={() => removeLesson(idx)} className="p-4 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-primary rounded-2xl border border-red-500/20 transition-all shadow-lg active:scale-95"><Trash2 className="w-5 h-5" /></button>
                  </div>
                </div>
              ))}
              {(formData.lessons || []).length === 0 && (
                <div className="text-center py-32 border-2 border-dashed border-premium-border/30 rounded-[3rem] italic text-text-muted/30 flex flex-col items-center space-y-6 group hover:border-accent/20 transition-all cursor-pointer" onClick={addLesson}>
                  <div className="w-20 h-20 rounded-full bg-subtle flex items-center justify-center group-hover:text-accent group-hover:scale-110 transition-all">
                    <Plus className="w-10 h-10" />
                  </div>
                  <p className="text-sm font-black uppercase tracking-[0.4em]">Awaiting tactical curriculum ingestion...</p>
                </div>
              )}
            </div>
            
            <div className="flex justify-center pt-8">
               <button 
                 type="button"
                 onClick={() => setActiveStep('details')}
                 className="text-[10px] font-black text-text-muted uppercase tracking-[0.4em] hover:text-accent transition-colors italic flex items-center gap-3"
               >
                 <ArrowUp className="w-4 h-4" />
                 Return to Parameters
               </button>
            </div>
          </motion.div>
        )}

        <div className="pt-12 border-t border-premium-border/20">
          <button
            type="submit"
            disabled={isSaving}
            className={`w-full py-8 rounded-[2.5rem] font-black uppercase tracking-[0.5em] text-xs transition-all disabled:opacity-50 shadow-2xl relative overflow-hidden group italic ${
              isSaving ? 'bg-primary/50 text-text-muted border border-premium-border/20' : 'bg-accent text-primary hover:bg-text hover:text-primary shadow-accent/20'
            }`}
          >
            {isSaving ? (
              <div className="flex items-center justify-center gap-6">
                <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                <span>SYNCHRONIZING_NODE...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-6 relative z-10 transition-transform group-hover:scale-105">
                <MonitorPlay className="w-6 h-6" />
                <span>{initialData ? 'Update Track Parameters' : 'Deploy Operational Track'}</span>
              </div>
            )}
          </button>
        </div>
      </form>

      {/* Internal Lesson Modal */}
      <AnimatePresence>
        {showLessonModal && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-primary/95 backdrop-blur-2xl"
              onClick={() => setShowLessonModal(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-4xl bg-dark-card border border-premium-border/50 rounded-[2.5rem] p-10 md:p-14 shadow-4xl text-text overflow-y-auto max-h-[85vh] premium-scroll"
            >
              <h4 className="text-3xl font-display font-black text-text italic tracking-tighter mb-10 uppercase">
                {editingLessonIndex !== null ? 'Modify' : 'Initialize'} <span className="text-accent underline underline-offset-8 decoration-accent/20">Lesson</span>
              </h4>
              <LessonForm 
                key={editingLessonIndex !== null ? `edit-${editingLessonIndex}` : 'new'}
                initialData={editingLessonIndex !== null ? formData.lessons![editingLessonIndex] : null}
                onSave={handleLessonSave}
                onCancel={() => setShowLessonModal(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LessonForm({ initialData, onSave, onCancel }: { initialData: Lesson | null, onSave: (data: Lesson) => void, onCancel: () => void }) {
  const [formData, setFormData] = useState<Lesson>(initialData || {
    id: '',
    title: '',
    description: '',
    type: 'VIDEO',
    videoUrl: '',
    content: '',
    duration: '',
    order: 0,
    additionalImages: []
  });
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingResource, setIsUploadingResource] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'VIDEO' | 'IMAGE' | 'RESOURCE') => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (type === 'RESOURCE') {
      setIsUploadingResource(true);
      const newImages: string[] = [];

      try {
        for (const file of files) {
          if (!file.type.startsWith('image/')) continue;
          const path = `lessons/resources/${Date.now()}_${file.name}`;
          const url = await storage.uploadFile(file, path);
          newImages.push(url);
        }

        setFormData(prev => ({ 
          ...prev, 
          additionalImages: [...(prev.additionalImages || []), ...newImages] 
        }));
      } catch (err: any) {
        console.error("Resource upload failed", err);
        alert(err?.message || "Failed to upload some images.");
      } finally {
        setIsUploadingResource(false);
      }
      return;
    }

    const file = files[0];
    if (type === 'VIDEO' && !file.type.startsWith('video/')) {
      alert("Please upload a valid video file.");
      return;
    }
    if (type === 'IMAGE' && !file.type.startsWith('image/')) {
      alert("Please upload a valid image file.");
      return;
    }

    setIsUploading(true);
    
    try {
      const path = `lessons/content/${Date.now()}_${file.name}`;
      const url = await storage.uploadFile(file, path);
      
      if (type === 'IMAGE') {
        setFormData(prev => ({ ...prev, content: url, type: 'IMAGE' }));
      } else {
        setFormData(prev => ({ ...prev, videoUrl: url, type: 'VIDEO' }));
      }
    } catch (err: any) {
      console.error("Upload failed", err);
      alert(err?.message || "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  const removeResource = (index: number) => {
    const updated = [...(formData.additionalImages || [])];
    updated.splice(index, 1);
    setFormData({ ...formData, additionalImages: updated });
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ ...formData, id: initialData?.id || Date.now().toString() }); }} className="space-y-12">
      {/* Step 1: Base Identity */}
      <section className="space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent text-[10px] font-black italic">01</div>
          <h4 className="text-sm font-black text-text uppercase tracking-widest italic">Core Information</h4>
          <div className="h-px flex-grow bg-premium-border/30"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Lesson Title</label>
            <input 
              required 
              value={formData.title} 
              onChange={e => setFormData({ ...formData, title: e.target.value })} 
              className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-base font-black text-text focus:border-accent outline-none" 
              placeholder="e.g. Identifying Value Gaps" 
            />
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Duration / Scope</label>
            <input 
              value={formData.duration || ''} 
              onChange={e => setFormData({ ...formData, duration: e.target.value })} 
              className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-sm font-bold text-text focus:border-accent outline-none" 
              placeholder="e.g. 15:42 Mins" 
            />
          </div>
        </div>
      </section>

      {/* Step 2: Media Assets */}
      <section className="space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent text-[10px] font-black italic">02</div>
          <h4 className="text-sm font-black text-text uppercase tracking-widest italic">Media Assets</h4>
          <div className="h-px flex-grow bg-premium-border/30"></div>
        </div>

        <div className="space-y-6">
          {/* Video Section */}
          <div className="bg-subtle/40 border border-premium-border/30 rounded-[2rem] p-8 space-y-6">
            <label className="text-[11px] font-black text-accent uppercase tracking-[0.4em] italic flex items-center">
              <Video className="w-4 h-4 mr-3" />
              Intelligence Broadcast (Video)
            </label>
            
            <div className="space-y-4">
              <input 
                type="text"
                placeholder="Youtube / Vimeo / Direct Video Link..."
                value={formData.videoUrl || ''}
                onChange={e => {
                  const value = e.target.value.trim();
                  const isVideo = value.length > 0;
                  setFormData({ 
                    ...formData, 
                    videoUrl: value,
                    type: isVideo ? 'VIDEO' : (formData.content ? 'IMAGE' : 'TEXT')
                  });
                }}
                className="w-full bg-primary/50 border border-premium-border/50 rounded-xl px-6 py-4 text-xs font-mono text-text-muted focus:border-accent outline-none"
              />

              {formData.videoUrl && (
                <div className="aspect-video rounded-2xl overflow-hidden border border-premium-border/50 bg-black shadow-inner relative group">
                  <VideoPlayer url={formData.videoUrl} />
                  <button 
                    type="button"
                    onClick={() => setFormData({ ...formData, videoUrl: '', type: formData.content ? 'IMAGE' : 'TEXT' })}
                    className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-premium-border/20"></div></div>
                <div className="relative flex justify-center text-[8px] font-black italic uppercase tracking-[0.5em] text-text-muted/40">
                  <span className="bg-secondary px-4">OR DIRECT MICRO-UPLOAD</span>
                </div>
              </div>

              <div className="flex items-center justify-center border-2 border-dashed border-premium-border/30 rounded-2xl p-10 hover:border-accent/40 transition-all group relative overflow-hidden bg-primary/20">
                <input 
                  type="file" 
                  accept="video/*" 
                  onChange={e => handleFileUpload(e, 'VIDEO')} 
                  className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                />
                <div className="text-center group-hover:scale-105 transition-transform">
                  <Upload className={`w-8 h-8 mx-auto mb-4 ${isUploading ? 'text-accent animate-pulse' : 'text-text-muted/60'}`} />
                  <div className="text-[10px] font-black text-text-muted/80 uppercase tracking-widest italic">
                    {isUploading ? 'SYNCHRONIZING_BITSTREAM...' : 'DROP_FOOTAGE_HERE'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Visual Section */}
          <div className="bg-subtle/40 border border-premium-border/30 rounded-[2rem] p-8 space-y-6">
             <label className="text-[11px] font-black text-accent uppercase tracking-[0.4em] italic flex items-center">
              <ImageIcon className="w-4 h-4 mr-3" />
              Primary Infographic / Asset
            </label>

            <div className="flex items-center justify-center border-2 border-dashed border-premium-border/30 rounded-2xl p-10 hover:border-accent/40 transition-all group relative overflow-hidden h-48 bg-primary/20">
               {formData.content && formData.type === 'IMAGE' ? (
                 <div className="relative w-full h-full group/preview">
                   <img src={formData.content} className="w-full h-full object-contain" alt="Preview" />
                   <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/preview:opacity-100 transition-opacity">
                     <button type="button" onClick={() => setFormData({ ...formData, content: '' })} className="p-4 bg-red-500 rounded-full text-white hover:scale-110 transition-transform">
                       <Trash2 className="w-6 h-6" />
                     </button>
                   </div>
                 </div>
               ) : (
                 <>
                   <input 
                    type="file" 
                    accept="image/*" 
                    onChange={e => handleFileUpload(e, 'IMAGE')} 
                    className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                   />
                   <div className="text-center group-hover:scale-105 transition-transform">
                    <ImageIcon className="w-8 h-8 mx-auto mb-4 text-text-muted/60" />
                    <div className="text-[10px] font-black text-text-muted/80 uppercase tracking-widest italic">UPLOAD_PRIMARY_VISUAL</div>
                   </div>
                 </>
               )}
            </div>
          </div>

          {/* Additional Resources */}
          <div className="bg-subtle/40 border border-premium-border/30 rounded-[2rem] p-8 space-y-6">
             <label className="text-[11px] font-black text-accent uppercase tracking-[0.4em] italic flex items-center">
              <Layers className="w-4 h-4 mr-3" />
              Supporting Artifacts (Gallery)
            </label>

            <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
               {formData.additionalImages?.map((img, idx) => (
                 <div key={idx} className="aspect-square relative rounded-xl border border-premium-border overflow-hidden group">
                   <img src={img} className="w-full h-full object-cover" alt={`Res ${idx}`} />
                   <button 
                    type="button" 
                    onClick={() => removeResource(idx)}
                    className="absolute -top-1 -right-1 p-1.5 bg-red-500 text-white rounded-bl-xl opacity-0 group-hover:opacity-100 transition-opacity"
                   >
                     <X className="w-3 h-3" />
                   </button>
                 </div>
               ))}
               <div className="aspect-square border-2 border-dashed border-premium-border/30 rounded-xl flex items-center justify-center hover:border-accent/40 transition-all cursor-pointer relative bg-primary/20">
                 <input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  onChange={e => handleFileUpload(e, 'RESOURCE')} 
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                 />
                 <Plus className={`w-5 h-5 ${isUploadingResource ? 'text-accent animate-spin' : 'text-text-muted/40'}`} />
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Step 3: Intelligence Breakdown */}
      <section className="space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent text-[10px] font-black italic">03</div>
          <h4 className="text-sm font-black text-text uppercase tracking-widest italic">Operational Narrative</h4>
          <div className="h-px flex-grow bg-premium-border/30"></div>
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Intelligence Breakdown (Markdown Supported)</label>
          <textarea 
            value={formData.description} 
            onChange={e => setFormData({ ...formData, description: e.target.value })} 
            className="w-full bg-subtle border border-premium-border/50 rounded-3xl px-8 py-8 h-64 resize-none text-base font-medium text-text focus:border-accent outline-none leading-relaxed custom-scrollbar" 
            placeholder="Structure the technical analysis and core teaching points..." 
          />
        </div>
      </section>

      <div className="flex justify-end gap-6 pt-12 border-t border-premium-border/20">
        <button 
          type="button" 
          onClick={onCancel}
          className="px-10 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.3em] hover:text-text transition-colors italic"
        >
          Discard Session
        </button>
        <button 
          type="submit"
          className="px-14 py-5 bg-accent text-primary rounded-xl text-[10px] font-black uppercase tracking-[0.4em] hover:bg-text hover:text-primary transition-all shadow-[0_0_30px_rgba(34,197,94,0.2)] italic"
        >
          Synchronize Content
        </button>
      </div>
    </form>
  );
}

function BrokerForm({ initialData, onSave, isSaving }: { initialData: any, onSave: (data: any) => void, isSaving: boolean }) {
  const [formData, setFormData] = useState(initialData || {
    brokerName: '', logoUrl: '', referralLink: '', description: '', rating: 5, badge: 'Trusted Partner', isVisible: true, order: 0
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-10">
      <div className="space-y-3">
        <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Broker Name</label>
        <input 
          required 
          value={formData.brokerName} 
          onChange={e => setFormData({ ...formData, brokerName: e.target.value })} 
          className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-8 py-5 text-lg font-black text-text focus:border-accent outline-none backdrop-blur-xl transition-all placeholder:text-text-muted/40" 
          placeholder="e.g. Exness, XM, OctaFX" 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2 text-left">Referral Link URL</label>
          <input 
            required 
            type="url"
            value={formData.referralLink} 
            onChange={e => setFormData({ ...formData, referralLink: e.target.value })} 
            className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-sm text-text focus:border-accent outline-none font-bold placeholder:text-text-muted/40" 
            placeholder="https://exness.com/referral/abc" 
          />
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2 text-left">Custom Logo URL (Optional)</label>
          <input 
            value={formData.logoUrl || ''} 
            onChange={e => setFormData({ ...formData, logoUrl: e.target.value })} 
            className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-sm text-text focus:border-accent outline-none font-bold placeholder:text-text-muted/40" 
            placeholder="https://example.com/logo.png" 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2 text-left">Promotional Custom Badge</label>
          <input 
            value={formData.badge || ''} 
            onChange={e => setFormData({ ...formData, badge: e.target.value })} 
            className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-sm text-text focus:border-accent outline-none font-bold placeholder:text-text-muted/40" 
            placeholder="e.g. Low Spreads, Recommended" 
          />
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2 text-left">Rating Score (1-5 Stars)</label>
          <select 
            value={formData.rating || 5} 
            onChange={e => setFormData({ ...formData, rating: Number(e.target.value) })} 
            className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-6 py-4 text-sm text-text focus:border-accent outline-none font-bold select-input"
          >
            <option value={5}>⭐⭐⭐⭐⭐ (5 Stars)</option>
            <option value={4}>⭐⭐⭐⭐ (4 Stars)</option>
            <option value={3}>⭐⭐⭐ (3 Stars)</option>
            <option value={2}>⭐⭐ (2 Stars)</option>
            <option value={1}>⭐ (1 Star)</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-text-muted/70 uppercase tracking-[0.3em] italic px-2">Broker Overview / Description</label>
        <textarea 
          required 
          value={formData.description} 
          onChange={e => setFormData({ ...formData, description: e.target.value })} 
          className="w-full bg-subtle border border-premium-border/50 rounded-2xl px-8 py-6 h-36 resize-none font-medium text-text-muted/80 leading-relaxed focus:border-accent outline-none" 
          placeholder="Briefly describe the pricing, execution features, or special benefits of this broker..." 
        />
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="w-full bg-accent text-primary py-5 rounded-2xl text-[11px] font-black uppercase tracking-[0.4em] hover:bg-text hover:text-primary transition-all disabled:opacity-50 italic"
      >
        {isSaving ? 'Synchronizing Node...' : 'Commit Settings'}
      </button>
    </form>
  );
}

