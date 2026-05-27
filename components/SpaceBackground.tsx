import React, { useEffect, useState } from 'react';

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

interface ShootingStar {
  id: number;
  x: number;
  y: number;
  delay: number;
  duration: number;
  color: string;
}

const SpaceBackground: React.FC = () => {
  const [stars, setStars] = useState<Star[]>([]);
  const [shootingStars, setShootingStars] = useState<ShootingStar[]>([]);

  useEffect(() => {
    // Generate random background stars
    const newStars = Array.from({ length: 120 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 1.5 + 0.8, // subtle dot stars
      delay: Math.random() * 4,
      duration: Math.random() * 3 + 2,
    }));
    setStars(newStars);

    // Generate shooting star configurations
    const colors = ['#6FFF00', '#22d3ee', '#ffffff']; // Neon green, Cyan, White
    const newShootingStars = Array.from({ length: 6 }).map((_, i) => ({
      id: i,
      x: Math.random() * 80 + 20, // Start coordinates
      y: Math.random() * 40,
      delay: Math.random() * 10,
      duration: Math.random() * 2 + 1.5,
      color: colors[i % colors.length],
    }));
    setShootingStars(newShootingStars);
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden z-0 bg-[#010828]">
      {/* Video Background served from CDN / CloudFront */}


      {/* Twinkling Dot Stars Layer */}
      <div className="absolute inset-0 pointer-events-none z-10">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute bg-white rounded-full opacity-0 animate-twinkle"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Shooting Stars Layer */}
      <div className="absolute inset-0 pointer-events-none z-15">
        {shootingStars.map((sStar) => (
          <div
            key={sStar.id}
            className="absolute shooting-star"
            style={{
              left: `${sStar.x}%`,
              top: `${sStar.y}%`,
              animationDelay: `${sStar.delay}s`,
              animationDuration: `${sStar.duration}s`,
              '--star-color': sStar.color,
            } as React.CSSProperties}
          />
        ))}
      </div>

      {/* Subtle overlays to enhance depth and readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#010828]/50 via-transparent to-[#010828]/80 pointer-events-none z-20" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#010828_95%)] pointer-events-none z-20" />

      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.15; transform: scale(0.8); }
          50% { opacity: 0.85; transform: scale(1.2); }
        }
        .animate-twinkle {
          animation: twinkle ease-in-out infinite;
        }

        .shooting-star {
          width: 100px;
          height: 2px;
          background: linear-gradient(90deg, var(--star-color), transparent);
          opacity: 0;
          transform: rotate(-45deg) translateX(0);
          animation: shoot ease-in-out infinite;
          filter: drop-shadow(0 0 4px var(--star-color));
        }

        @keyframes shoot {
          0% {
            transform: rotate(-45deg) translateX(0) scale(0);
            opacity: 0;
          }
          5% {
            opacity: 1;
            transform: rotate(-45deg) translateX(0) scale(1);
          }
          15% {
            transform: rotate(-45deg) translateX(-300px) scale(1);
            opacity: 0;
          }
          100% {
            transform: rotate(-45deg) translateX(-300px) scale(0);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default SpaceBackground;
