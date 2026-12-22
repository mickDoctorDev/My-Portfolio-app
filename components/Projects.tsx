import React from 'react';
import type { Project } from '../types';
import { GitHubIcon, ExternalLinkIcon } from './Icons';
import AnimateOnScroll from './AnimateOnScroll';

const SAM_logo = "../assets/images/SAMTECH_logo.png";
const ZOMBIE_logo = "../assets/images/SAMSEN_VS_ZOMBIE_logo.png";

const projectsData: Project[] = [
  {
    title: 'Nopcompany',
    description: 'A service website aimed at resolving issues within my family business, enhanced with a chatbot.',
    tags: ['React', 'NextJS', 'MongoDB', 'Gemini API'],
    imageUrl: "https://znzzn7sflh66ipma.public.blob.vercel-storage.com/DataTimeline%20photoes/Screenshot%202569-05-27%20at%2021.52.29.png",
    liveUrl: 'https://nopcompany.vercel.app/',
    githubUrl: 'https://github.com/mickDoctorDev/web-comess-final-project.git',
  },
  {
    title: 'Moodee - CP CUP 2025',
    description: 'A application for monitoring the pig behaviour in CP farm',
    tags: ['React', 'ML', 'Image processing', 'Postman'],
    imageUrl: "https://znzzn7sflh66ipma.public.blob.vercel-storage.com/DataTimeline%20photoes/Screenshot%202569-05-27%20at%2021.55.04.png",
    liveUrl: 'https://moodeew.vercel.app/',
    githubUrl: 'https://github.com/wirepecion/test-web-figma-bot.git',
  },
  {
    title: 'Python Hunt 2026 Grader',
    description: 'An enhancement of the folkiesss/cafe-grader-docker project, deployed on a Google Cloud VM to serve as an automated grading system for participants.',
    tags: ['Docker', 'Python', 'Google Cloud'],
    imageUrl: "https://znzzn7sflh66ipma.public.blob.vercel-storage.com/DataTimeline%20photoes/Screenshot%202569-05-27%20at%2022.09.41.png",
    liveUrl: '#',
    githubUrl: 'https://github.com/mickDoctorDev/cafe-grader-docker.git',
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

const ProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  return (
    <div className="group liquid-glass border border-white/10 rounded-2xl overflow-hidden transition-all duration-500 hover:shadow-[0_0_30px_rgba(111,255,0,0.18)] hover:border-neon/40 hover:-translate-y-2 hover:scale-105 flex flex-col h-full shadow-[0_4px_30px_rgba(0,0,0,0.3)]">
      <img src={project.imageUrl} alt={project.title} className="w-full h-48 object-cover border-b border-white/10 transition-transform duration-700 group-hover:scale-105" />
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-lg sm:text-xl md:text-2xl font-grotesk uppercase tracking-wider mb-2 text-cream group-hover:text-neon transition-colors">{project.title}</h3>
        <p className="font-mono text-cream/70 text-sm leading-relaxed mb-4 flex-grow">{project.description}</p>
        <div className="flex flex-wrap gap-2 mb-6">
          {project.tags.map((tag) => (
            <span key={tag} className="liquid-glass border border-neon/30 text-neon font-mono text-xs px-3 py-1 rounded-full">
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center space-x-6 pt-4 border-t border-white/10">
          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center font-mono text-sm text-cream/70 hover:text-neon transition-colors">
            <GitHubIcon className="w-5 h-5 mr-2" />
            Source Code
          </a>
          {project.liveUrl && project.liveUrl !== '#' && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="flex items-center font-mono text-sm text-cream/70 hover:text-neon transition-colors">
              <ExternalLinkIcon className="w-5 h-5 mr-2" />
              Live Demo
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

const Projects: React.FC = () => {
  return (
    <section id="projects" className="py-20 md:py-32 relative">
      <div className="absolute bottom-10 left-10 w-32 h-32 -z-10 opacity-30 hidden lg:block">
        <div className="w-full h-full rounded-full bg-gradient-to-bl from-neon to-cyan-500 shadow-[0_0_35px_rgba(111,255,0,0.25)] relative">
        </div>
        <div className="absolute top-1/2 left-1/2 w-[180%] h-[180%] -translate-x-1/2 -translate-y-1/2 border-4 border-neon/10 rounded-full rotate-[30deg]"></div>
        <div className="absolute top-1/2 left-1/2 w-[150%] h-[150%] -translate-x-1/2 -translate-y-1/2 border-2 border-cyan-400/10 rounded-full rotate-[30deg]"></div>
      </div>
      <div className="container mx-auto text-center px-4 md:px-8">
        <AnimateOnScroll animation="slide-up">
          <h2 className="text-2xl md:text-5xl font-grotesk uppercase tracking-widest text-cream mb-2">
            Constellations of Code
          </h2>
          {/* Accent cursive subtitle */}
          <p className="text-lg md:text-2xl font-condiment text-neon tracking-wide mb-4 transform -rotate-1 select-none">
            My systems and creations
          </p>
          {/* Underline neon bar */}
          <div className="w-20 h-1 bg-neon mx-auto mb-12 rounded-full shadow-[0_0_8px_#6FFF00]"></div>
        </AnimateOnScroll>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projectsData.map((project, index) => (
            <AnimateOnScroll key={index} animation="slide-up" delay={index * 150} className="h-full">
              <ProjectCard project={project} />
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;