import React, { useState, useEffect, useRef } from 'react';
import { timelineData } from '../timelineData';
import type { TimelineItem } from '../types';
import AnimateOnScroll from './AnimateOnScroll';

const categories: TimelineItem['category'][] = ['PCSHSPL', 'SAMSEN', 'CHULA'];

const Timeline: React.FC = () => {
  // Default to all categories selected or just the first one? 
  // "Choose multiple periods" implies starting with one or all. Let's start with all for a full view, or just PCSHSPL as before.
  // Let's start with all to show the "connected" nature immediately.
  const [selectedCategories, setSelectedCategories] = useState<TimelineItem['category'][]>(['PCSHSPL', 'SAMSEN', 'CHULA']);

  const sectionRef = useRef<HTMLDivElement>(null);
  const activeLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const section = sectionRef.current;
      const activeLine = activeLineRef.current;
      if (!section || !activeLine) return;

      const rect = section.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      // Start growing when 65% of screen is below section top
      const startOffset = viewportHeight * 0.65;
      // Complete growth when 25% of screen remains above section bottom
      const endOffset = viewportHeight * 0.25;

      const scrollRange = rect.height - startOffset + endOffset;
      const scrolled = -rect.top + startOffset;
      const activeProgress = Math.max(0, Math.min(1, scrolled / scrollRange));

      activeLine.style.height = `${activeProgress * 100}%`;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    setTimeout(handleScroll, 50);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [selectedCategories]);

  const toggleCategory = (category: TimelineItem['category']) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const filteredData = timelineData.filter(item => selectedCategories.includes(item.category));

  return (
    <section id="timeline" ref={sectionRef} className="py-20 md:py-32 relative overflow-hidden min-h-screen">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#010828]/50 to-transparent -z-10"></div>

      <div className="container mx-auto px-4 md:px-8 relative z-10">
        <AnimateOnScroll animation="slide-up">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-5xl font-grotesk uppercase tracking-widest text-cream mb-2">
              Mission Log
            </h2>
            <p className="text-lg md:text-2xl font-condiment text-neon tracking-wide mb-4 transform -rotate-1 select-none">
              A chronicle of development phases
            </p>
            <div className="w-20 h-1 bg-neon mx-auto mb-6 rounded-full shadow-[0_0_8px_#6FFF00]"></div>
            <p className="text-cream/70 max-w-2xl mx-auto font-mono text-xs sm:text-sm md:text-base">
              Select mission phases to view the trajectory.
            </p>
          </div>
        </AnimateOnScroll>

        {/* Mission Control (Multi-select Tabs) */}
        <AnimateOnScroll animation="slide-up" delay={150}>
          <div className="flex flex-wrap justify-center gap-4 mb-16">
            {categories.map((category) => {
              const isActive = selectedCategories.includes(category);
              return (
                <button
                  key={category}
                  onClick={() => toggleCategory(category)}
                  className={`
                    liquid-glass relative px-6 py-3 rounded-full font-grotesk uppercase tracking-widest text-sm transition-all duration-300 border-2
                    ${isActive
                      ? 'border-neon text-neon shadow-[0_0_20px_rgba(111,255,0,0.3)] bg-white/[0.02]'
                      : 'border-white/10 text-cream/55 hover:border-neon/30 hover:text-neon/70'}
                  `}
                >
                  {/* Rocket Icon for Active Tab */}
                  {isActive && (
                    <span className="absolute -left-2 -top-2 text-xl filter drop-shadow-lg animate-bounce">
                      🚀
                    </span>
                  )}
                  {category}
                </button>
              );
            })}
          </div>
        </AnimateOnScroll>

        {/* Timeline Content */}
        <div className="relative max-w-4xl mx-auto">
          {/* Central Line - Scroll-responsive laser path */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-1 bg-white/5 md:-ml-0.5 rounded-full overflow-hidden">
            <div
              ref={activeLineRef}
              className="absolute top-0 left-0 w-full bg-gradient-to-b from-neon via-cyan-400 to-neon shadow-[0_0_15px_#6FFF00] transition-all duration-75 ease-out rounded-full"
              style={{ height: '0%' }}
            ></div>
          </div>

          <div className="space-y-12">
            {filteredData.map((item, index) => (
              <div key={index} className={`relative flex flex-col md:flex-row items-center w-full ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>

                {/* Planet/Node */}
                <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-8 h-8 z-20 flex items-center justify-center">
                  <div className="w-4 h-4 bg-neon rounded-full shadow-[0_0_15px_#6FFF00] relative">
                    <div className="absolute inset-0 bg-white rounded-full animate-ping opacity-20"></div>
                  </div>
                </div>

                {/* Spacer */}
                <div className="hidden md:block md:w-1/2"></div>

                {/* Content Card */}
                <div className={`w-full md:w-1/2 pl-12 md:pl-0 ${index % 2 === 0 ? 'md:pr-12' : 'md:pl-12'}`}>
                  <AnimateOnScroll 
                    animation={index % 2 === 0 ? 'slide-right' : 'slide-left'} 
                    delay={100}
                    className="w-full"
                  >
                    <div className="group relative liquid-glass border border-white/10 p-6 rounded-2xl hover:border-neon/40 transition-all duration-300 hover:shadow-[0_0_30px_rgba(111,255,0,0.15)]">

                      {/* Decorative Corner */}
                      <div className="absolute top-0 right-0 w-16 h-16 overflow-hidden rounded-tr-2xl">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-neon/10 to-transparent transform rotate-45 translate-x-10 -translate-y-10 group-hover:from-neon/20 transition-colors duration-300"></div>
                      </div>

                      <div className="flex items-center justify-between mb-4">
                        <span className="inline-block px-3 py-1 rounded-md bg-[#010828]/60 border border-neon/30 text-neon text-xs font-mono">
                          {item.year}
                        </span>
                        <span className="text-xs text-cream/50 uppercase tracking-widest font-mono">{item.category}</span>
                      </div>

                      <h3 className="text-lg sm:text-xl md:text-2xl font-grotesk uppercase tracking-wider text-cream mb-3 group-hover:text-neon transition-colors">
                        {item.title}
                      </h3>

                      <p className="text-cream/70 font-mono text-sm leading-relaxed mb-4">
                        {item.description}
                      </p>

                      {item.image && (
                        <div className="max-h-0 overflow-hidden group-hover:max-h-96 transition-all duration-700 ease-in-out">
                          <div className="mt-4 rounded-lg overflow-hidden border border-white/10 shadow-lg">
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-full h-auto object-cover"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </AnimateOnScroll>
                </div>
              </div>
            ))}
          </div>

          {filteredData.length === 0 && (
            <div className="text-center text-cream/50 font-mono py-20">
              <p>Select a mission phase to view data.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Timeline;