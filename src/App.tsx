import { BrowserRouter as Router, Routes, Route, ScrollRestoration } from 'react-router-dom';
import { useEffect } from 'react';
import { storage } from './lib/storage';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Courses from './pages/Courses';
import About from './pages/About';
import Blog from './pages/Blog';
import Contact from './pages/Contact';
import Admin from './pages/Admin';
import CourseDetails from './pages/CourseDetails';

export default function App() {
  useEffect(() => {
    const initStorage = async () => {
      await storage.init();
    };
    initStorage();
  }, []);

  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-white font-sans overflow-x-hidden">
        <Navbar />
        
        <main className="flex-grow pt-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:id" element={<CourseDetails />} />
            <Route path="/about" element={<About />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

