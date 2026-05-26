import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import CoreTraits from './components/CoreTraits';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ScrollToTopButton from './components/ScrollToTopButton';
import Timeline from './components/Timeline';
import Welcome from './components/Welcome';
import PortfolioViewer from './components/PortfolioViewer';
import InteractiveBackground from './components/InteractiveBackground';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'welcome' | 'home' | 'timeline' | 'portfolio'>('welcome');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    // Apply dark class to html element based on theme state
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleNavigate = (view: 'welcome' | 'home' | 'timeline' | 'portfolio', sectionId?: string) => {
    if (view !== currentView) {
      setCurrentView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (view === 'home' && sectionId) {
        setTimeout(() => {
          const element = document.getElementById(sectionId);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }, 100);
      }
    } else {
      if (sectionId) {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="min-h-screen font-sans transition-colors duration-300 dark:text-white text-gray-900 overflow-x-hidden">
      <div className={`fixed inset-0 z-0 pointer-events-none transition-colors duration-500 ${theme === 'dark'
        ? 'bg-gradient-to-b from-black via-[#1e0a33] to-[#3a1d5f]'
        : 'bg-gradient-to-b from-blue-50 via-white to-purple-50'
        }`}>
        <InteractiveBackground theme={theme} />
      </div>

      {currentView === 'welcome' ? (
        <Welcome
          onEnter={() => handleNavigate('home')}
          onOpenPortfolio={() => handleNavigate('portfolio')}
        />
      ) : currentView === 'portfolio' ? (
        <div className="relative z-10 flex flex-col min-h-screen animate-[fadeIn_0.5s_ease-out]">
          <PortfolioViewer onBack={() => handleNavigate('welcome')} />
        </div>
      ) : (
        <div className="relative z-10 flex flex-col min-h-screen animate-[fadeIn_2s_ease-out]">
          <Header
            currentView={currentView}
            onNavigate={(view, id) => handleNavigate(view, id)}
            theme={theme}
            toggleTheme={toggleTheme}
          />
          <main className="container mx-auto px-4 md:px-8 flex-grow">
            <Hero />
            <About onNavigate={handleNavigate as any} />
            <CoreTraits />
            <Timeline />
            <Projects />
            <Skills />
            <Contact />
          </main>
          <Footer />
          <ScrollToTopButton />
        </div>
      )}
    </div>
  );
};

export default App;