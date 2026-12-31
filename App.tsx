import React, { lazy, Suspense, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Flight from './components/Flight';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ScrollToTopButton from './components/ScrollToTopButton';
import Timeline from './components/Timeline';
import ScrollCue from './components/ScrollCue';
import SlideDown from './components/SlideDown';
import Welcome from './components/Welcome';
import Sky from './components/Sky';
import { travelTo } from './components/hyperdrive';

// Brings the PDF engine with it, so it only loads when opened.
const PortfolioViewer = lazy(() => import('./components/PortfolioViewer'));

type View = 'welcome' | 'home' | 'portfolio';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('welcome');
  const [isOpening, setIsOpening] = useState(true);

  const showView = (view: View) => {
    setCurrentView(view);
    window.scrollTo(0, 0);
  };

  return (
    <div className="app">
      <Sky />

      {isOpening && (
        <Welcome
          onEnter={() => showView('home')}
          onDone={() => setIsOpening(false)}
          onOpenPortfolio={() => showView('portfolio')}
        />
      )}

      {currentView === 'portfolio' && (
        <Suspense fallback={<p className="viewer-note">Opening the folder…</p>}>
          <PortfolioViewer onBack={() => { setIsOpening(true); showView('welcome'); }} />
        </Suspense>
      )}

      {currentView === 'home' && (
        <>
          <Header onNavigate={travelTo} />
          <div className="page">
            <main>
              <Hero />
              <About />
              <Flight />
              <Timeline />
              <Projects />
              <Skills />
              <Contact />
            </main>
            <Footer />
          </div>
          <ScrollToTopButton />
          {!isOpening && <SlideDown />}
          {!isOpening && <ScrollCue />}
        </>
      )}
    </div>
  );
};

export default App;
