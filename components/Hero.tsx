import React, { lazy, Suspense } from 'react';
import Portrait from './Portrait';
import RollingNumber from './RollingNumber';
import SocialLinks from './SocialLinks';

const Laptop3D = lazy(() => import('./Laptop3D'));
const hasWebGL = !!document.createElement('canvas').getContext('webgl2');

// GitHub totals for mickDoctorDev since 2024, private contributions included. Read with `gh` on 2026-12-23.
const stats = [
  { label: 'GitHub contributions', value: 203 },
  { label: 'commits', value: 111 },
  { label: 'public repositories', value: 15 },
  { label: 'pull requests', value: 14 },
];

// Put the file at assets/resume.pdf and the button turns on by itself.
const resumeUrl = Object.values(import.meta.glob<string>('../assets/resume.pdf', { eager: true, query: '?url', import: 'default' }))[0];

const FlatLaptop: React.FC = () => (
  <svg className="laptop" viewBox="0 0 400 190" aria-hidden="true">
    <rect x="55" y="6" width="290" height="166" rx="14" fill="#c4c8d3" stroke="#ffffff99" strokeWidth="2" />
    <path d="M200 66l7 16 17 2-13 11 4 17-15-9-15 9 4-17-13-11 17-2z" fill="#F2EEE5" />
    <path d="M22 172h356l-8 14q-3 4-9 4H39q-6 0-9-4z" fill="#8e93a3" />
  </svg>
);

const Hero: React.FC = () => (
  <section id="home" className="hero">
    <div className="who">
      <h1 className="cond">Mick</h1>
      <p className="full">Noppawat Loryingyongphaisal</p>
      <p className="nick">mickDoctorDev</p>
      <p className="pitch">A developer who turns ideas into stunning web realities in the vast universe of code.</p>
      <SocialLinks />
      <a className="resume" href={resumeUrl} download="Noppawat-Loryingyongphaisal-Resume.pdf" aria-disabled={!resumeUrl}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14" />
        </svg>
        Download My Resume
      </a>
    </div>

    <div className="stage">
      <Portrait />
      {hasWebGL ? <Suspense fallback={null}><Laptop3D /></Suspense> : <FlatLaptop />}
    </div>

    <dl className="stats">
      {stats.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd className="cond"><RollingNumber value={value} /></dd>
        </div>
      ))}
    </dl>
  </section>
);

export default Hero;
