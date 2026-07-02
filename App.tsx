import { useEffect, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Stats from './components/Stats';
import Services from './components/Services';
import WhyChooseUs from './components/WhyChooseUs';
import Footer from './components/Footer';
import LoginModal from './components/LoginModal';
import RegisterPage from './components/RegisterPage';
import DashboardView from './components/DashboardView';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  useEffect(() => {
    // Listeners for global authentication / navigation modal triggers
    const handleOpenLogin = () => {
      setIsLoginOpen(true);
      setIsRegisterOpen(false);
    };

    const handleOpenRegister = () => {
      setIsRegisterOpen(true);
      setIsLoginOpen(false);
    };

    window.addEventListener('open-login-modal', handleOpenLogin);
    window.addEventListener('open-register-page', handleOpenRegister);

    return () => {
      window.removeEventListener('open-login-modal', handleOpenLogin);
      window.removeEventListener('open-register-page', handleOpenRegister);
    };
  }, []);

  useEffect(() => {
    // Only run intersection observer if we are on the landing page
    if (isLoggedIn || isRegisterOpen) return;

    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('opacity-100', 'translate-y-0', 'pointer-events-auto');
          entry.target.classList.remove('opacity-0', 'translate-y-8', 'pointer-events-none');
          // Unobserve the element after it has been revealed
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    // Timeout to make sure DOM elements are mounted and painted
    const timer = setTimeout(() => {
      const revealElements = document.querySelectorAll('.reveal');
      revealElements.forEach((el) => observer.observe(el));
    }, 100);

    return () => {
      clearTimeout(timer);
      const revealElements = document.querySelectorAll('.reveal');
      revealElements.forEach((el) => observer.unobserve(el));
    };
  }, [isLoggedIn, isRegisterOpen]);

  // View state rendering logic
  if (isLoggedIn) {
    return (
      <DashboardView 
        onLogout={() => setIsLoggedIn(false)} 
      />
    );
  }

  if (isRegisterOpen) {
    return (
      <RegisterPage 
        onBackToHome={() => setIsRegisterOpen(false)}
        onRegisterSuccess={() => {
          setIsRegisterOpen(false);
          setIsLoggedIn(true);
        }}
        onOpenLogin={() => {
          setIsRegisterOpen(false);
          setIsLoginOpen(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white selection:bg-mint-400/30 selection:text-emerald-900 font-sans">
      <Header />
      <main>
        <Hero />
        <About />
        <Stats />
        <Services />
        <WhyChooseUs />
      </main>
      <Footer />

      {/* Login Modal Overlay */}
      <LoginModal 
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onOpenRegister={() => setIsRegisterOpen(true)}
        onLoginSuccess={() => setIsLoggedIn(true)}
      />
    </div>
  );
}

