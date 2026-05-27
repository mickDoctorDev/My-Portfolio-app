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
          <h2 className="text-2xl md:text-5xl font-grotesk uppercase tracking-widest text-cream mb-2 select-none">
            My Cosmic Journey
          </h2>
          {/* Accent Cursive subtitle */}
          <p className="text-lg md:text-2xl font-condiment text-neon tracking-wide mb-4 transform -rotate-1 select-none">
            A chronicle of software engineering and creation
          </p>
          {/* Accent Underline Bar */}
          <div className="w-20 h-1 bg-neon mx-auto mb-10 rounded-full shadow-[0_0_8px_#6FFF00]"></div>
        </AnimateOnScroll>
        <AnimateOnScroll animation="slide-up" delay={150}>
          <div className="max-w-5xl mx-auto liquid-glass p-8 md:p-12 rounded-3xl shadow-[0_4px_30px_rgba(0,0,0,0.3)] border border-white/10 flex flex-col md:flex-row items-center gap-10 md:gap-14">
            
            {/* Rounded Rectangle Liquid Glass Video Card */}
            <div className="w-full sm:w-72 h-64 sm:h-80 md:w-80 md:h-[22rem] rounded-2xl overflow-hidden relative border border-white/20 shadow-[0_0_40px_rgba(111,255,0,0.25)] flex-shrink-0 animate-float z-10 bg-black/20">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              >
                <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260331_054411_511c1b7a-fb2f-42ef-bf6c-32c0b1a06e79.mp4" type="video/mp4" />
              </video>
              {/* Liquid Glass Overlay Effect (frosted glass shine) */}
              <div className="absolute inset-0 bg-gradient-to-tr from-white/15 via-transparent to-white/5 pointer-events-none rounded-2xl"></div>
              {/* Glass Glossy Shines */}
              <div className="absolute top-4 left-4 w-12 h-6 bg-white/25 rounded-full rotate-[-30deg] filter blur-[1px]"></div>
              <div className="absolute bottom-5 right-5 w-6 h-6 bg-white/10 rounded-full"></div>
              {/* Border glowing highlight ring */}
              <div className="absolute inset-0 rounded-2xl border-2 border-neon/30 animate-pulse"></div>
            </div>

            {/* Description Text Column */}
            <div className="flex-grow flex flex-col items-center md:items-start text-center md:text-left">
              <p className="text-sm sm:text-base md:text-lg font-mono text-cream/80 leading-relaxed">
                Hello! I'm Mick, a passionate full stack developer with creative and innovative skills charting my course through the digital cosmos. My journey began with a curiosity for how beautiful interfaces come to life, and it has since evolved into a full-blown mission to build seamless, user-centric web experiences.
              </p>
              <br />
              <p className="text-sm sm:text-base md:text-lg font-mono text-cream/80 leading-relaxed">
                With a strong command of modern web technologies, I love crafting responsive and dynamic applications. From the smallest component to the overall architecture, I am dedicated to writing clean, efficient, and scalable code. Let's build something amazing together and launch it into the web-iverse!
              </p>
            </div>

          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
};

export default About;