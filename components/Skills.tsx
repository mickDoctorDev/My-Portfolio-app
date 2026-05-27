import React, { useRef, useState, useEffect } from 'react';
import type { Skill } from '../types';
import AnimateOnScroll from './AnimateOnScroll';
import { 
  ReactIcon, 
  TypeScriptIcon, 
  NodeIcon, 
  TailwindIcon, 
  JavaScriptIcon, 
  NextJSIcon, 
  FigmaIcon, 
  GitIcon,
  PythonIcon,
  CPPIcon,
  DartIcon,
  FirebaseIcon,
  JavaIcon,
  HTML5Icon,
  FlutterIcon,
  CSS3Icon,
} from './Icons';

const skillsData: Skill[] = [
  { name: 'Python', icon: <PythonIcon /> },
  { name: 'C++', icon: <CPPIcon />},
  { name: 'Dart', icon: <DartIcon />},
  { name: 'Java', icon: <JavaIcon />},
  { name: 'HTML5', icon: <HTML5Icon />},
  { name: 'CSS3', icon: <CSS3Icon />},
  { name: 'JavaScript', icon: <JavaScriptIcon /> },
  { name: 'TypeScript', icon: <TypeScriptIcon /> },
  { name: 'Tailwind CSS', icon: <TailwindIcon /> },
  { name: 'React', icon: <ReactIcon /> },
  { name: 'Next.js', icon: <NextJSIcon /> },
  { name: 'Node.js', icon: <NodeIcon /> },
  { name: 'Firebase', icon: <FirebaseIcon />},
  { name: 'Flutter', icon: <FlutterIcon />},
  { name: 'Figma', icon: <FigmaIcon /> },
  { name: 'Git', icon: <GitIcon /> },
];

const SkillCard = ({ skill }: { skill: Skill }) => (
  <div
    className="
      group/card relative flex flex-col items-center justify-center p-6
      liquid-glass border border-white/10 rounded-2xl
      transition-all duration-500 ease-out
      hover:border-neon/40 hover:scale-105 hover:shadow-[0_0_35px_rgba(111,255,0,0.2)]
      w-[180px] h-[160px] select-none cursor-pointer shadow-[0_4px_30px_rgba(0,0,0,0.3)]
    "
  >
    <div className="w-16 h-16 mb-4 text-cream transition-colors duration-300 group-hover/card:text-neon">
      {skill.icon}
    </div>
    <p className="text-sm sm:text-base md:text-lg font-mono text-cream transition-colors duration-300 group-hover/card:text-neon">
      {skill.name}
    </p>
  </div>
);

const Skills: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Create 4 sets of skills to ensure smooth infinite scrolling and enough content for 2 rows
  const displaySkills = [...skillsData, ...skillsData, ...skillsData, ...skillsData];

  useEffect(() => {
    let animationFrameId: number;

    const animate = () => {
      if (scrollRef.current && !isDragging && !isPaused) {
        scrollRef.current.scrollLeft += 1; // Auto-scroll speed
        
        // Infinite scroll logic: Reset when halfway through
        // We use 4 sets, so resetting at half-width (2 sets) is seamless
        if (scrollRef.current.scrollLeft >= scrollRef.current.scrollWidth / 2) {
          scrollRef.current.scrollLeft = 0;
        }
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isDragging, isPaused]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.pageX - (scrollRef.current?.offsetLeft || 0));
    setScrollLeft(scrollRef.current?.scrollLeft || 0);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
    setIsPaused(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - (scrollRef.current?.offsetLeft || 0);
    const walk = (x - startX) * 1.5; // Scroll speed multiplier during drag
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollLeft - walk;
    }
  };

  return (
    <section id="skills" className="py-20 md:py-32 relative">
      <div className="absolute top-20 right-20 w-16 h-16 -z-10 opacity-30 hidden md:block">
          <div className="w-full h-full rounded-full bg-gradient-to-br from-cream to-slate-400 shadow-[0_0_20px_rgba(239,244,255,0.25)] relative">
            <div className="absolute top-3 right-3 w-4 h-4 bg-slate-500/40 rounded-full"></div>
            <div className="absolute bottom-4 left-2 w-2 h-2 bg-slate-500/40 rounded-full"></div>
          </div>
      </div>
      
      <div className="container mx-auto text-center px-4 md:px-8">
        <AnimateOnScroll animation="slide-up">
          <h2 className="text-2xl md:text-5xl font-grotesk uppercase tracking-widest text-cream mb-2">
            My Tech Toolkit
          </h2>
          {/* Accent Cursive Subtitle */}
          <p className="text-lg md:text-2xl font-condiment text-neon tracking-wide mb-4 transform -rotate-1 select-none">
            An inventory of systems and modules
          </p>
          {/* Underline neon bar */}
          <div className="w-20 h-1 bg-neon mx-auto mb-12 rounded-full shadow-[0_0_8px_#6FFF00]"></div>
        </AnimateOnScroll>

        <AnimateOnScroll animation="slide-up" delay={150}>
          <div className="relative w-full mx-auto rounded-lg">
            {/* Gradient Masks for fading effect at edges - Adjusted for space theme */}
            <div className="absolute rounded-l-3xl top-0 left-0 z-20 w-12 md:w-22 h-full bg-gradient-to-r from-[#010828] to-transparent pointer-events-none"></div>
            <div className="absolute rounded-r-3xl top-0 right-0 z-20 w-12 md:w-22 h-full bg-gradient-to-l from-[#010828] to-transparent pointer-events-none"></div>
            {/* Scrollable Container */}
            <div 
              ref={scrollRef}
              className="flex overflow-x-hidden cursor-grab active:cursor-grabbing py-10 px-4 select-none"
              onMouseDown={handleMouseDown}
              onMouseLeave={handleMouseLeave}
              onMouseUp={handleMouseUp}
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setIsPaused(true)}
            >
              <div className="grid grid-rows-2 grid-flow-col gap-6 px-4">
                {displaySkills.map((skill, index) => (
                  <SkillCard key={`${skill.name}-${index}`} skill={skill} />
                ))}
              </div>
            </div>
            <div className="container text-center">
              <div className="animate-pulse space-x-4 font-mono text-xs uppercase tracking-widest text-cream/50">Drag / Hover - Pause</div>
            </div>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
};

export default Skills;