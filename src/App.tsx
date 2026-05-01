import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { storage } from './lib/storage';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PageSkeleton from './components/common/PageSkeleton';
import ProtectedRoute from './routes/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';

const Home = lazy(()=>import('./pages/Home'));
const Courses = lazy(()=>import('./pages/Courses'));
const About = lazy(()=>import('./pages/About'));
const Blog = lazy(()=>import('./pages/Blog'));
const Contact = lazy(()=>import('./pages/Contact'));
const Admin = lazy(()=>import('./pages/Admin'));
const CourseDetails = lazy(()=>import('./pages/CourseDetails'));
const Terms = lazy(()=>import('./pages/Terms'));
const Privacy = lazy(()=>import('./pages/Privacy'));
const FAQ = lazy(()=>import('./pages/FAQ'));
const Education = lazy(()=>import('./pages/Education'));
const Careers = lazy(()=>import('./pages/Careers'));
const DisclaimerPage = lazy(()=>import('./pages/DisclaimerPage'));
const TradeVerification = lazy(()=>import('./pages/trading/TradeVerification'));
const TradeReplay = lazy(()=>import('./pages/trading/TradeReplay'));
const AiAssistant = lazy(()=>import('./pages/trading/AiAssistant'));
const Leaderboard = lazy(()=>import('./pages/trading/Leaderboard'));

function AnimatedRoutes() {
  const location = useLocation();
  return <AnimatePresence mode="wait"><motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}><Suspense fallback={<PageSkeleton />}><Routes location={location}><Route path="/" element={<Home />} /><Route path="/courses" element={<Courses />} /><Route path="/courses/:id" element={<CourseDetails />} /><Route path="/about" element={<About />} /><Route path="/blog" element={<Blog />} /><Route path="/contact" element={<Contact />} /><Route path="/admin" element={<ProtectedRoute roles={['admin']}><Admin /></ProtectedRoute>} /><Route path="/terms" element={<Terms />} /><Route path="/privacy" element={<Privacy />} /><Route path="/faq" element={<FAQ />} /><Route path="/education" element={<Education />} /><Route path="/careers" element={<Careers />} /><Route path="/disclaimer" element={<DisclaimerPage />} /><Route path="/trades/verification" element={<ProtectedRoute roles={['admin','trader']}><TradeVerification /></ProtectedRoute>} /><Route path="/trades/replay" element={<TradeReplay />} /><Route path="/trades/assistant" element={<AiAssistant />} /><Route path="/trades/leaderboard" element={<Leaderboard />} /></Routes></Suspense></motion.div></AnimatePresence>;
}

export default function App() {
  useEffect(() => { storage.init(); }, []);
  return <AuthProvider><Router><div className="flex flex-col min-h-screen bg-white font-sans overflow-x-hidden"><Navbar /><main className="flex-grow pt-16"><AnimatedRoutes /></main><Footer /></div></Router></AuthProvider>;
}
