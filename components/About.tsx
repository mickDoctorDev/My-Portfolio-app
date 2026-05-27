import React from 'react';
import AnimateOnScroll from './AnimateOnScroll';

interface AboutProps {
  onNavigate: (view: 'home' | 'timeline', sectionId?: string) => void;
}

const About: React.FC<AboutProps> = ({ onNavigate }) => {
  return (
    <section id="about" className="py-20 md:py-32 relative">
      <div className="absolute top-10 right-10 w-24 h-24 -z-10 opacity-30 hidden md:block">
        <div className="w-full h-full rounded-full bg-gradient-to-br from-neon to-cyan-500 shadow-[0_0_35px_rgba(111,255,0,0.3)] relative">
          {/* Craters styled in navy base */}
          <div className="absolute top-4 left-4 w-5 h-5 bg-[#010828]/40 rounded-full"></div>
          <div className="absolute bottom-5 right-3 w-8 h-8 bg-[#010828]/40 rounded-full"></div>
          <div className="absolute top-1/2 left-1/3 w-3 h-3 bg-[#010828]/40 rounded-full"></div>
        </div>
      </div>
      <div className="container mx-auto text-center px-4 md:px-8">
        <AnimateOnScroll animation="slide-up">
          <h2 className="text-3xl md:text-5xl font-grotesk uppercase tracking-widest text-cream mb-2 select-none">
            My Cosmic Journey
          </h2>
          {/* Accent Cursive subtitle */}
          <p className="text-2xl font-condiment text-neon tracking-wide mb-4 transform -rotate-1 select-none">
            A chronicle of software engineering and creation
          </p>
          {/* Accent Underline Bar */}
          <div className="w-20 h-1 bg-neon mx-auto mb-10 rounded-full shadow-[0_0_8px_#6FFF00]"></div>
        </AnimateOnScroll>
        <AnimateOnScroll animation="slide-up" delay={150}>
          <div className="max-w-3xl mx-auto liquid-glass p-8 md:p-12 rounded-2xl shadow-[0_4px_30px_rgba(0,0,0,0.3)] border border-white/10 flex flex-col items-center">
            <p className="text-lg font-mono text-cream/80 leading-relaxed text-left">
              Hello! I'm Mick, a passionate full stack developer with creative and innovative skills charting my course through the digital cosmos. My journey began with a curiosity for how beautiful interfaces come to life, and it has since evolved into a full-blown mission to build seamless, user-centric web experiences.
            </p>
            <br />
            <p className="text-lg font-mono text-cream/80 leading-relaxed text-left">
              With a strong command of modern web technologies, I love crafting responsive and dynamic applications. From the smallest component to the overall architecture, I am dedicated to writing clean, efficient, and scalable code. Let's build something amazing together and launch it into the web-iverse!
            </p>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
};

export default About;