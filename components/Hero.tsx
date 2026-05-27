import React, { useState, useEffect } from 'react';
import Astronaut from './Astronaut';

const images = [
  { id: 'main', src: 'https://znzzn7sflh66ipma.public.blob.vercel-storage.com/ChulaUniform.png', alt: 'Profile' },
  { id: 'coding', src: 'https://znzzn7sflh66ipma.public.blob.vercel-storage.com/Coding.JPG', alt: 'Coding' },
  { id: 'chill', src: 'https://znzzn7sflh66ipma.public.blob.vercel-storage.com/Chill.png', alt: 'Chill' },
  { id: 'tech', src: 'https://znzzn7sflh66ipma.public.blob.vercel-storage.com/Google_Office.png', alt: 'Technology' },
];

type Position = 'center' | 'topLeft' | 'bottomLeft' | 'topRight';

const positionStyles: Record<Position, string> = {
  center: "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 sm:w-72 sm:h-72 md:w-96 md:h-96 border-4 border-neon/50 shadow-[0_0_50px_rgba(111,255,0,0.35)] z-20 hover:scale-105 transition-all duration-500",
  topLeft: "-left-4 -top-4 w-20 h-20 md:w-32 md:h-32 lg:w-40 lg:h-40 border-2 border-cyan-400/30 shadow-[0_0_15px_rgba(34,211,238,0.2)] z-30 cursor-pointer hover:scale-110 hover:border-cyan-400 transition-all duration-300",
  bottomLeft: "-left-8 bottom-20 w-16 h-16 md:w-28 md:h-28 lg:w-36 lg:h-36 border-2 border-cyan-400/30 shadow-[0_0_15px_rgba(34,211,238,0.2)] z-20 cursor-pointer hover:scale-110 hover:border-cyan-400 transition-all duration-300",
  topRight: "right-5 -top-5 w-16 h-16 md:w-28 md:h-28 lg:w-36 lg:h-36 border-2 border-cyan-400/30 shadow-[0_0_15px_rgba(34,211,238,0.2)] z-30 cursor-pointer hover:scale-110 hover:border-cyan-400 transition-all duration-300",
};

const Hero: React.FC = () => {
  // Track which image is in which position
  const [slots, setSlots] = useState<Record<string, Position>>({
    'main': 'center',
    'coding': 'topLeft',
    'chill': 'bottomLeft',
    'tech': 'topRight',
  });

  const [showBubble, setShowBubble] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowBubble(prev => !prev);
    }, 5000); // Toggle every 3 seconds
    return () => clearInterval(interval);
  }, []);

  const handleImageClick = (clickedId: string) => {
    const currentPosition = slots[clickedId];

    // If clicking the center image, do nothing
    if (currentPosition === 'center') return;

    // Find the id of the image currently in the center
    const centerImageId = Object.keys(slots).find(key => slots[key] === 'center');

    if (centerImageId) {
      // Swap positions
      setSlots(prev => ({
        ...prev,
        [clickedId]: 'center',
        [centerImageId]: currentPosition,
      }));
    }
  };

  return (
    <section id="home" className="min-h-screen flex items-center justify-center py-20 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 w-full h-full overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover scale-105"
        >
          <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260331_045634_e1c98c76-1265-4f5c-882a-4276f2080894.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#010828]/60" />
      </div>
      <div className="container mx-auto flex flex-col md:flex-row items-center justify-between text-center md:text-left px-4 md:px-8">
        <div className="md:w-1/2 mb-10 md:mb-0 z-10">
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-grotesk uppercase tracking-wider text-cream leading-none mb-4 select-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
            Hi, I'm <span className="text-neon">Mick</span>
          </h1>
          {/* Neon accent bar */}
          <div className="w-24 h-1.5 bg-neon mb-6 rounded-full mx-auto md:mx-0 shadow-[0_0_10px_#6FFF00]"></div>

          <p className="text-lg md:text-xl font-mono text-cream/70 mb-10 max-w-lg mx-auto md:mx-0 leading-relaxed transition-colors">
            A Developer who turns ideas into stunning web realities in the vast universe of code.
          </p>
          <a
            href="#about"
            className="liquid-glass inline-block text-cream hover:text-neon font-grotesk uppercase tracking-widest text-lg py-4 px-10 rounded-full transition-all duration-300 transform hover:scale-105 shadow-[0_0_20px_rgba(111,255,0,0.12)] hover:shadow-[0_0_35px_rgba(111,255,0,0.35)] border border-white/10"
          >
            Explore My Universe
          </a>
        </div>
        <div className="md:w-1/2 top-10 flex justify-center items-center relative">
          {/* Profile Container */}
          <div className="relative w-80 h-80 sm:w-96 sm:h-96 md:w-[32rem] md:h-[32rem] animate-float z-10 flex items-center justify-center">

            {/* Companion Astronaut (Floating in front) */}
            <div className="absolute -right-6 -bottom-6 w-40 h-40 md:w-64 md:h-64 z-40 animate-float-delayed drop-shadow-2xl transform rotate-12">
              <Astronaut />
              {/* Speech Bubble */}
              <div className={`absolute -top-5 -right-0 liquid-glass text-cream px-4 py-2 rounded-xl rounded-bl-none shadow-lg text-sm font-grotesk tracking-wider whitespace-nowrap transition-opacity duration-500 ${showBubble ? 'opacity-100' : 'opacity-0'}`}>
                Click to change 📸
              </div>
            </div>

            {/* Rotating Rings (Holographic Effect) */}
            <div className="absolute inset-0 rounded-full border-2 border-neon/30 border-dashed animate-[spin_12s_linear_infinite] z-10"></div>
            <div className="absolute inset-4 rounded-full border-2 border-cyan-400/30 border-dotted animate-[spin_18s_linear_infinite_reverse] z-10"></div>
            <div className="absolute inset-0 rounded-full border border-neon/15 animate-ping opacity-20 z-10"></div>

            {/* Render All Images with Transitions */}
            {images.map((img) => (
              <div
                key={img.id}
                className={`absolute rounded-full overflow-hidden transition-all duration-700 ease-in-out ${positionStyles[slots[img.id]]}`}
                onClick={() => handleImageClick(img.id)}
              >
                <div className={`absolute inset-0 transition-colors duration-300 ${slots[img.id] === 'center' ? 'bg-transparent' : 'bg-black/0'}`}></div>
                <img
                  src={img.src}
                  alt={img.alt}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}

            {/* Orbiting Planet */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 w-8 h-8 bg-cyan-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.8)] animate-bounce z-30"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;