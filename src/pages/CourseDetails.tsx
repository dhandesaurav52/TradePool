import ReactMarkdown from 'react-markdown';
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { BookOpen, Clock, BarChart, User, CheckCircle2, ArrowRight, ShieldCheck, PlayCircle, Lock, Info, Landmark, Loader2 } from 'lucide-react';
import { storage } from '../lib/storage';
import { STORAGE_KEYS, WHATSAPP_LINK } from '../constants';
import { Course, Enrollment } from '../types';
import { useAuth } from '../lib/AuthContext';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CourseDetails() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [checkingEnrollment, setCheckingEnrollment] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const loadRazorpayScript = () => {
    return new Promise<boolean>((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        console.warn('Razorpay script load blocked or failed.');
        resolve(false);
      };
      document.body.appendChild(script);
    });
  };

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const courses = await storage.get<Course>(STORAGE_KEYS.COURSES);
        const meta = courses.find(c => c.id === courseId);
        if (meta) {
          const lessons = await storage.getLessons(courseId);
          setCourse({ ...meta, lessons });
        } else {
          navigate('/courses');
        }
      } catch (error) {
        console.error('Failed to fetch course details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId, navigate]);

  useEffect(() => {
    const checkEnrollment = async () => {
      if (isAdmin) {
        setIsEnrolled(true);
        setCheckingEnrollment(false);
        return;
      }

      if (!user || !courseId) {
        setCheckingEnrollment(false);
        return;
      }

      try {
        const enrollmentsRef = collection(db, STORAGE_KEYS.ENROLLMENTS);
        const q = query(
          enrollmentsRef, 
          where('userId', '==', user.uid), 
          where('courseId', '==', courseId)
        );
        const querySnapshot = await getDocs(q);
        setIsEnrolled(!querySnapshot.empty);
      } catch (error) {
        console.error('Failed to check enrollment:', error);
      } finally {
        setCheckingEnrollment(false);
      }
    };

    checkEnrollment();
  }, [user, courseId, isAdmin]);

  const handleBuyNow = async () => {
    if (!user) {
      navigate('/admin');
      return;
    }

    if (!course) return;

    setIsProcessing(true);

    try {
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        alert('Failed to load payment gateway (Razorpay). Please check your internet connection/sandbox permissions.');
        setIsProcessing(false);
        return;
      }

      // 1. Create Order on backend
      const response = await fetch('/api/razorpay/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseFloat(course.price),
          currency: 'INR',
          receipt: `cr_${course.id.substring(0, 8)}_${Date.now()}`,
        }),
      });

      const orderData = await response.json();

      if (!orderData.id) {
        throw new Error('Failed to create order');
      }

      // 2. Open Razorpay Checkout
      const options = {
        key: (import.meta as any).env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'TRADEPOOL',
        description: `Enrollment for ${course.title}`,
        order_id: orderData.id,
        handler: async (response: any) => {
          // 3. Verify Payment on backend
          try {
            const verifyRes = await fetch('/api/razorpay/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();

            if (verifyData.status === 'ok') {
              // 4. Create Enrollment in Firestore
              await addDoc(collection(db, STORAGE_KEYS.ENROLLMENTS), {
                userId: user.uid,
                courseId: course.id,
                enrolledAt: new Date().toISOString(),
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
              });

              setIsEnrolled(true);
              setIsProcessing(false);
              navigate(`/learn/${course.id}`);
            } else {
              alert('Payment verification failed. Please contact support.');
            }
          } catch (error) {
            console.error('Verification Error:', error);
            alert('Payment verification failed.');
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: user.displayName || '',
          email: user.email || '',
        },
        theme: {
          color: '#22c55e',
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response: any) {
        console.error('Payment Failed:', response.error);
        alert('Payment failed: ' + response.error.description);
        setIsProcessing(false);
      });
      rzp.open();
    } catch (error) {
      console.error('Payment Initialization Error:', error);
      alert('Failed to initialize payment.');
      setIsProcessing(false);
    }
  };

  const handleFreeEnroll = async () => {
    if (!user) {
      navigate('/admin');
      return;
    }

    if (!course) return;

    setIsProcessing(true);

    try {
      await addDoc(collection(db, STORAGE_KEYS.ENROLLMENTS), {
        userId: user.uid,
        courseId: course.id,
        enrolledAt: new Date().toISOString(),
        paymentId: 'free_access_protocol',
        orderId: 'free_access_protocol',
      });

      setIsEnrolled(true);
      setIsProcessing(false);
      navigate(`/learn/${course.id}`);
    } catch (error) {
      console.error('Free Enrollment Error:', error);
      alert('Failed to authorize free track access.');
      setIsProcessing(false);
    }
  };

  if (loading || checkingEnrollment) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="min-h-screen bg-primary pb-24">
      {/* Hero Header */}
      <section className="relative min-h-[50vh] md:min-h-[70vh] flex items-center overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0">
          <img 
            src={course.thumbnail} 
            alt={course.title} 
            className="w-full h-full object-cover grayscale opacity-40 md:opacity-50" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/95 to-primary/40 md:via-primary/90 md:to-primary/20" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <div className="flex flex-wrap items-center gap-3 md:gap-4 mb-4 md:mb-6">
              <span className={`px-3 md:px-4 py-1 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] border backdrop-blur-md ${
                (course.level?.toUpperCase() === 'BEGINNER') ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                (course.level?.toUpperCase() === 'INTERMEDIATE') ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                'bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]'
              }`}>
                {course.level}
              </span>
              <div className="flex items-center gap-2 text-text font-mono text-[8px] md:text-[10px] uppercase tracking-widest bg-black/20 px-3 py-1 rounded-full backdrop-blur-md">
                <Clock size={10} className="md:w-[12px] md:h-[12px] text-accent" />
                <span>{course.duration}</span>
              </div>
            </div>
            
            <h1 className="text-2xl md:text-5xl lg:text-6xl font-display font-black text-text italic tracking-tighter mb-4 md:mb-8 leading-[1.1] drop-shadow-2xl uppercase">
              {course.title}
            </h1>
            
            <p className="text-xs md:text-lg lg:text-xl text-text-muted font-sans leading-relaxed mb-8 md:mb-10 max-w-2xl break-words">
              {course.shortDescription}
            </p>

            <div className="flex flex-wrap items-center gap-4 md:gap-8">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 md:w-12 md:h-12 rounded-lg md:rounded-xl bg-secondary border border-premium-border flex items-center justify-center text-accent">
                  <User size={14} className="md:w-5 md:h-5" />
                </div>
                <div>
                  <div className="text-[8px] md:text-[10px] text-text-muted uppercase font-mono tracking-widest">Instructor</div>
                  <div className="font-bold text-xs md:text-base text-text leading-tight">{course.instructor}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 md:w-12 md:h-12 rounded-lg md:rounded-xl bg-secondary border border-premium-border flex items-center justify-center text-accent">
                  <BookOpen size={14} className="md:w-5 md:h-5" />
                </div>
                <div>
                  <div className="text-[8px] md:text-[10px] text-text-muted uppercase font-mono tracking-widest">Curriculum</div>
                  <div className="font-bold text-xs md:text-base text-text leading-tight">{course.totalLessons} Lessons</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-16">
            {/* Description */}
            <section className="bg-secondary/50 backdrop-blur-xl border border-premium-border rounded-[2.5rem] p-8 md:p-12">
              <h2 className="text-3xl font-display font-black text-text italic tracking-tighter mb-8 flex items-center gap-4">
                <Info size={28} className="text-accent" />
                Track <span className="text-accent">Intelligence</span>
              </h2>
              <div className="markdown-content font-sans text-base md:text-lg text-text leading-relaxed px-1">
                <ReactMarkdown>{course.fullDescription}</ReactMarkdown>
              </div>
            </section>

            {/* Curriculum */}
            <section className="space-y-8">
              <h2 className="text-2xl md:text-3xl font-display font-black text-text italic tracking-tighter flex items-center gap-4">
                <PlayCircle size={28} className="text-accent" />
                Operational <span className="text-accent">Curriculum</span>
              </h2>
              
              <div className="space-y-4">
                {course.lessons.sort((a, b) => a.order - b.order).map((lesson, idx) => (
                  <div 
                    key={lesson.id}
                    onClick={() => {
                      if (isEnrolled) {
                        navigate(`/learn/${course.id}`, { state: { initialLessonIndex: idx } });
                      }
                    }}
                    className={`flex items-start sm:items-center gap-4 md:gap-6 p-4 md:p-6 rounded-xl md:rounded-2xl border transition-all ${
                      isEnrolled ? 'bg-secondary border-premium-border hover:border-accent group cursor-pointer' : 'bg-secondary/30 border-premium-border/50 opacity-80'
                    }`}
                  >
                    <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-primary border border-premium-border flex-shrink-0 flex items-center justify-center font-display font-black text-accent text-base md:text-lg group-hover:scale-110 transition-transform">
                      {idx + 1}
                    </div>
                    
                    <div className="flex-grow min-w-0">
                      <h4 className={`font-black text-base md:text-lg truncate break-words ${isEnrolled ? 'text-text group-hover:text-accent' : 'text-text-muted'}`}>
                        {lesson.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-3 mt-1">
                        <span className="text-[8px] md:text-[10px] font-mono text-text-muted uppercase tracking-widest">{lesson.type}</span>
                        {lesson.duration && (
                          <span className="text-[8px] md:text-[10px] font-mono text-text-muted uppercase tracking-widest">• {lesson.duration}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex-shrink-0">
                      {!isEnrolled ? (
                        <Lock size={16} className="text-gray-600 md:w-[18px] md:h-[18px]" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent opacity-0 group-hover:opacity-100 transition-opacity">
                          <PlayCircle size={16} />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar / Actions */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-32 space-y-8">
              {/* Enrollment Card */}
              <div className="bg-gradient-to-br from-secondary to-premium-bg border-2 border-premium-border rounded-[2.5rem] p-8 shadow-3xl shadow-accent/5 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl -mr-16 -mt-16" />
                
                <div className="relative z-10">
                  <div className="text-xs font-black text-text-muted uppercase tracking-[0.3em] mb-2">
                    {course.isFree || course.price === '0' ? 'Open Access' : 'Institutional Access'}
                  </div>
                  <div className="flex items-end gap-2 mb-8">
                    <span className="text-5xl font-display font-black text-text italic tracking-tighter">
                      {course.isFree || course.price === '0' ? 'FREE' : `₹${course.price}`}
                    </span>
                    <span className="text-text-muted font-mono text-sm mb-2">
                      {course.isFree || course.price === '0' ? '/ Zero Cost' : '/ One-time'}
                    </span>
                  </div>

                  {isEnrolled ? (
                    <button 
                      onClick={() => navigate(`/learn/${course.id}`)}
                      className="w-full py-5 bg-accent text-primary rounded-2xl font-black uppercase tracking-[0.3em] text-xs hover:brightness-110 hover:scale-[1.01] transition-all shadow-xl shadow-accent/20 flex items-center justify-center gap-3"
                    >
                      <span>Continue Evolution</span>
                      <ArrowRight size={18} />
                    </button>
                  ) : course.isFree || course.price === '0' ? (
                    <button 
                      onClick={handleFreeEnroll}
                      disabled={isProcessing}
                      className="w-full py-5 bg-accent text-primary rounded-2xl font-black uppercase tracking-[0.3em] text-xs hover:brightness-110 hover:scale-[1.01] transition-all shadow-xl shadow-accent/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          <span>Unlocking Track...</span>
                        </>
                      ) : (
                        <>
                          <span>Activate Free Access</span>
                          <ShieldCheck size={18} />
                        </>
                      )}
                    </button>
                  ) : (
                    <button 
                      onClick={handleBuyNow}
                      disabled={isProcessing}
                      className="w-full py-5 bg-accent text-primary rounded-2xl font-black uppercase tracking-[0.3em] text-xs hover:brightness-110 hover:scale-[1.01] transition-all shadow-xl shadow-accent/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <span>Buy Now</span>
                          <ShieldCheck size={18} />
                        </>
                      )}
                    </button>
                  )}

                  <div className="mt-8 space-y-4">
                    <div className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-text-muted">
                      <CheckCircle2 size={14} className="text-accent" />
                      <span>Lifetime Protocol Access</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-text-muted">
                      <CheckCircle2 size={14} className="text-accent" />
                      <span>Direct Mentorship Channel</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-text-muted">
                      <CheckCircle2 size={14} className="text-accent" />
                      <span>Operational Blueprint PDF</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Secure Payment Note */}
              <div className="bg-secondary/30 border border-premium-border/50 rounded-2xl p-6 flex gap-4">
                <div className="text-accent">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <div className="text-[10px] font-black text-text uppercase tracking-widest mb-1 italic">Secure Verification</div>
                  <p className="text-[10px] text-text-muted font-mono leading-relaxed uppercase tracking-tighter">
                    All enrollments are processed via encrypted verification protocols. Direct support available 24/7.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
