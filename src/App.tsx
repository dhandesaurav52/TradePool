import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { storage } from './lib/storage';
import { AuthProvider } from './lib/AuthContext';
import { MarketDataProvider } from './hooks/useMarketData';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Admin from './pages/Admin';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import ForgotPassword from './pages/ForgotPassword';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import FAQ from './pages/FAQ';
import Education from './pages/Education';
import Careers from './pages/Careers';
import DisclaimerPage from './pages/DisclaimerPage';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import Learn from './pages/Learn';
import MyCourses from './pages/MyCourses';
import LiveFeed from './pages/LiveFeed';

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/education" element={<Education />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:courseId" element={<CourseDetails />} />
          <Route path="/my-courses" element={<MyCourses />} />
          <Route path="/learn/:courseId" element={<Learn />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="/live-feed" element={<LiveFeed />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isLearnPage = location.pathname.startsWith('/learn/');

  return (
    <div className="flex flex-col min-h-screen bg-primary font-sans overflow-x-hidden">
      {!isLearnPage && <Navbar />}
      
      <main className={`flex-grow w-full ${isLearnPage ? '' : 'pt-[88px]'} mx-auto`}>
        <div className={isLearnPage ? '' : "max-w-7xl mx-auto w-full"}>
          {children}
        </div>
      </main>

      {!isLearnPage && <Footer />}
    </div>
  );
}

export default function App() {
  useEffect(() => {
    // Initialize storage
    const initStorage = async () => {
      await storage.init();
    };
    initStorage();

    // Initialize theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
  }, []);

  return (
    <Router>
      <AuthProvider>
        <MarketDataProvider>
          <Layout>
            <AnimatedRoutes />
          </Layout>
        </MarketDataProvider>
      </AuthProvider>
    </Router>
  );
}

