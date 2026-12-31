import React, { useEffect, useState } from 'react';
import { travelTo } from './hyperdrive';

const STOPS = ['about', 'journey', 'timeline', 'projects', 'skills', 'contact'];

/** The first section that starts below the current one; none once the contact form is on screen. */
const nextStop = () => {
  const contact = document.getElementById('contact');
  if (!contact || contact.getBoundingClientRect().top < window.innerHeight * 0.6) return undefined;
  return STOPS.find(id => document.getElementById(id)!.getBoundingClientRect().top > 100);
};

/** Comes and goes at the bottom of the screen and takes visitors one section further. */
const ScrollCue: React.FC = () => {
  const [hasNext, setHasNext] = useState(true);

  useEffect(() => {
    const onScroll = () => setHasNext(!!nextStop());
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!hasNext) return null;
  return (
    <button type="button" className="scroll-cue" onClick={() => { const id = nextStop(); if (id) travelTo(id); }}>
      Explore my journey
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 5v14m0 0l-6-6m6 6l6-6" />
      </svg>
    </button>
  );
};

export default ScrollCue;
