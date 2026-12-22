import React from 'react';
import type { Project } from '../types';
import hotelBooking from '../assets/images/project-hotel-booking.webp';
import toiletTruck from '../assets/images/project-toilet-truck.webp';
import { GitHubIcon, ExternalLinkIcon } from './Icons';
import AnimateOnScroll from './AnimateOnScroll';

const projectsData: Project[] = [
  {
    title: 'Hotel Booking & Reservation Platform',
    description: 'A full-stack booking app built in a team. I owned JWT auth, role-based access, rate limiting, booking logic, email, QR codes, and the frontend, and wrote 61 automated tests.',
    tags: ['React', 'Redux Toolkit', 'Express', 'MongoDB'],
    imageUrl: hotelBooking,
    liveUrl: 'https://sw-dev-project-1-hotel-booking.vercel.app/',
    githubUrl: 'https://github.com/mickDoctorDev/SW-DEV-Project-1-Hotel-Booking',
  },
  {
    title: 'Toilet Truck',
    description: 'A Pathum Wan event web app, designed and built solo: visitors earn points for sorting trash and spend them on toilet-truck entry. Has an append-only points ledger and realtime truck positions.',
    tags: ['React', 'TypeScript', 'Supabase'],
    imageUrl: toiletTruck,
    liveUrl: 'https://entrewebsite.vercel.app/',
  },
  {
    title: 'Python Hunt Grader',
    description: 'Migrated an existing automated grader (folkiesss/cafe-grader-docker) to Docker on a GCP VM. It served 56 accounts in live quizzes and exam sessions.',
    context: 'GDG on Campus Chulalongkorn',
    tags: ['Docker', 'Python', 'GCP VM', 'Linux'],
    imageUrl: "https://znzzn7sflh66ipma.public.blob.vercel-storage.com/DataTimeline%20photoes/Screenshot%202569-05-27%20at%2022.09.41.png",
    liveUrl: '#',
    githubUrl: 'https://github.com/mickDoctorDev/cafe-grader-docker.git',
  },
  {
    title: 'TechMairuuLegal',
    description: 'Identity verification and evidence tracing for wills and inheritance, for law firms, lawyers, and the public. Built solo.',
    context: 'Chula Legal Tech 2025, Qualification Round',
    tags: ['TypeScript', 'Gemini API', 'NLP'],
  },
  {
    title: 'Moodee: Swine Behavior Monitoring',
    description: 'A computer-vision system that monitors swine behavior on a CP farm.',
    context: 'CP CUP 2025, National Round',
    tags: ['React', 'Python', 'OpenCV'],
    imageUrl: "https://znzzn7sflh66ipma.public.blob.vercel-storage.com/DataTimeline%20photoes/Screenshot%202569-05-27%20at%2021.55.04.png",
    liveUrl: 'https://moodeew.vercel.app/',
  },
  {
    title: 'Smart Turtle Habitat Monitoring',
    description: 'A wave-simulation and sensor-alert system for a tortoise pond, built with veterinary students.',
    tags: ['Next.js', 'Raspberry Pi', 'IoT Sensors', 'LINE Messaging API'],
  },
  {
    title: 'Nopcompany',
    description: 'A service website aimed at resolving issues within my family business, enhanced with a chatbot.',
    tags: ['React', 'NextJS', 'MongoDB', 'Gemini API'],
    imageUrl: "https://znzzn7sflh66ipma.public.blob.vercel-storage.com/DataTimeline%20photoes/Screenshot%202569-05-27%20at%2021.52.29.png",
    liveUrl: 'https://nopcompany.vercel.app/',
    githubUrl: 'https://github.com/mickDoctorDev/web-comess-final-project.git',
  },
  {
    title: 'SAMTECH_Application',
    description: 'Color detection application with live-cam on mobile phone',
    tags: ['Flutter', 'Dart', 'App', 'iOS', 'Android'],
    imageUrl: "https://znzzn7sflh66ipma.public.blob.vercel-storage.com/SAMTECH_logo.png",
    liveUrl: '#',
    githubUrl: 'https://github.com/mickDoctorDev/SAMTECH_Application-Dart',
  },
  {
    title: 'SAMSEN_VS_ZOMBIE-Edition',
    description: 'Mini-game that help teacher do game for learning easier.',
    tags: ['C++', 'Game Development', 'Notepad++'],
    imageUrl: "https://znzzn7sflh66ipma.public.blob.vercel-storage.com/Screenshot%202568-11-27%20at%2020.50.37.png",
    liveUrl: '#',
    githubUrl: 'https://github.com/mickDoctorDev/SAMSEN_VS_ZOMBIE-Edition',
  },
];

const lean = (e: React.PointerEvent<HTMLDivElement>) => {
  if (e.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = e.currentTarget;
  // Measured on the still parent: the card's own box shifts while it leans.
  const box = card.parentElement!.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width, y = (e.clientY - box.top) / box.height;
  card.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 14}deg) rotateX(${(0.5 - y) * 12}deg)`;
  card.style.setProperty('--x', `${x * 100}%`);
  card.style.setProperty('--y', `${y * 100}%`);
};

const ProjectRow: React.FC<{ project: Project }> = ({ project }) => (
  <article className="project">
    <div className="project-frame">
      <div className="project-card" onPointerMove={lean} onPointerLeave={e => { e.currentTarget.style.transform = ''; }}>
        {project.imageUrl
          ? <img src={project.imageUrl} alt={`${project.title} screenshot`} loading="lazy" decoding="async" />
          : <span className="project-blank" aria-hidden="true">🚀</span>}
      </div>
    </div>
    <div>
      <h3 className="cond">{project.title}</h3>
      <p className="tags">{project.tags.join(', ')}</p>
      {project.context && <p className="context">{project.context}</p>}
      <p>{project.description}</p>
      <p className="links">
        {project.githubUrl && (
          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"><GitHubIcon />Source code</a>
        )}
        {project.liveUrl && project.liveUrl !== '#' && (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"><ExternalLinkIcon />Live demo</a>
        )}
      </p>
    </div>
  </article>
);

const Projects: React.FC = () => (
  <section id="projects" className="scene projects">
    <AnimateOnScroll>
      <h2 className="cond">Constellations of code</h2>
    </AnimateOnScroll>
    {projectsData.map(project => <ProjectRow key={project.title} project={project} />)}
  </section>
);

export default Projects;
