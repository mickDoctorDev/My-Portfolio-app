import React, { useEffect, useState } from 'react';

const navLinks = [
  { id: 'about', label: 'About' },
  { id: 'journey', label: 'Journey' },
  { id: 'timeline', label: 'Mission log' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

const Header: React.FC<{ onNavigate: (sectionId: string) => void }> = ({ onNavigate }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setIsMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className={`topbar ${isScrolled ? 'scrolled' : ''} ${isMenuOpen ? 'open' : ''}`}>
      <a href="#home" className="brand cond" onClick={go('home')}>mickDoctorDev</a>
      <nav aria-label="Main">
        <ul id="main-menu">
          {navLinks.map(({ id, label }) => (
            <li key={id}><a href={`#${id}`} onClick={go(id)}>{label}</a></li>
          ))}
        </ul>
      </nav>
      <button
        className="burger"
        onClick={() => setIsMenuOpen(open => !open)}
        aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isMenuOpen}
        aria-controls="main-menu"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d={isMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 8h16M4 16h16'} />
        </svg>
      </button>
    </header>
  );
};

export default Header;
