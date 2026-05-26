import React, { useEffect, useRef } from 'react';

interface InteractiveBackgroundProps {
  theme: 'dark' | 'light';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  originalRadius: number;
  alpha: number;
  isCustom?: boolean; // For custom stardust generated on drag
  life?: number;      // Lifetime for custom particles
  maxLife?: number;
}

const InteractiveBackground: React.FC<InteractiveBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000, isDown: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    const maxParticles = 100;
    const connectionDistance = 100;

    // Handle high DPI / Retina screens
    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);
      
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;

      // Re-init standard particles to match the screen boundaries
      initParticles();
    };

    const getThemeColors = () => {
      if (theme === 'dark') {
        return {
          particleColors: ['rgba(255, 255, 255, 0.7)', 'rgba(34, 211, 238, 0.6)', 'rgba(168, 85, 247, 0.6)'],
          lineColor: (dist: number) => `rgba(168, 85, 247, ${0.12 * (1 - dist / connectionDistance)})`,
          cursorParticle: 'rgba(34, 211, 238, 0.8)',
        };
      } else {
        return {
          particleColors: ['rgba(59, 130, 246, 0.25)', 'rgba(236, 72, 153, 0.25)', 'rgba(14, 165, 233, 0.25)'],
          lineColor: () => 'transparent', // No lines in light mode to stay ultra clean
          cursorParticle: 'rgba(168, 85, 247, 0.4)',
        };
      }
    };

    const initParticles = () => {
      particles = [];
      const colors = getThemeColors().particleColors;

      for (let i = 0; i < maxParticles; i++) {
        const radius = theme === 'dark' 
          ? Math.random() * 1.5 + 0.8 
          : Math.random() * 2.5 + 1.2;

        particles.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          radius: radius,
          originalRadius: radius,
          alpha: Math.random() * 0.5 + 0.2,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    };

    // Track mouse on window to prevent layout blocking
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;

      // When mouse is down, spawn drag particles
      if (mouseRef.current.isDown) {
        spawnDragParticles(e.clientX, e.clientY);
      }
    };

    const handleMouseDown = () => {
      mouseRef.current.isDown = true;
    };

    const handleMouseUp = () => {
      mouseRef.current.isDown = false;
    };

    const handleMouseLeave = () => {
      mouseRef.current.x = -1000;
      mouseRef.current.y = -1000;
      mouseRef.current.isDown = false;
    };

    // Touch event support for tablets and mobile devices
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        mouseRef.current.x = touch.clientX;
        mouseRef.current.y = touch.clientY;
        spawnDragParticles(touch.clientX, touch.clientY);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      mouseRef.current.isDown = true;
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        mouseRef.current.x = touch.clientX;
        mouseRef.current.y = touch.clientY;
      }
    };

    const handleTouchEnd = () => {
      mouseRef.current.isDown = false;
      mouseRef.current.x = -1000;
      mouseRef.current.y = -1000;
    };

    const spawnDragParticles = (x: number, y: number) => {
      const colors = getThemeColors();
      const count = theme === 'dark' ? 3 : 2;

      for (let i = 0; i < count; i++) {
        const maxLife = Math.random() * 30 + 20;
        particles.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          radius: Math.random() * 2 + 1,
          originalRadius: Math.random() * 2 + 1,
          alpha: 1,
          color: theme === 'dark' 
            ? (Math.random() > 0.5 ? 'rgba(34, 211, 238, 0.9)' : 'rgba(236, 72, 153, 0.9)')
            : 'rgba(168, 85, 247, 0.6)',
          isCustom: true,
          life: maxLife,
          maxLife: maxLife,
        });
      }
    };

    // Main animation loop
    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const colors = getThemeColors();
      const repulsionRadius = 120;
      const mouse = mouseRef.current;

      // Update and draw particles
      particles = particles.filter((p) => {
        // Handle drag-custom particles lifecycle
        if (p.isCustom && p.life !== undefined && p.maxLife !== undefined) {
          p.life--;
          p.alpha = p.life / p.maxLife;
          if (p.life <= 0) return false;
        }

        // Apply mouse force (Repulsion)
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < repulsionRadius) {
          const force = (repulsionRadius - dist) / repulsionRadius;
          const angle = Math.atan2(dy, dx);
          
          // Smooth repulsion push
          p.x += Math.cos(angle) * force * 2.5;
          p.y += Math.sin(angle) * force * 2.5;
          
          // Increase size slightly for reaction effect
          if (theme === 'dark') {
            p.radius = p.originalRadius * (1 + force * 0.5);
          }
        } else {
          // Gently return to original size
          if (p.radius > p.originalRadius) {
            p.radius -= 0.05;
          } else {
            p.radius = p.originalRadius;
          }
        }

        // Standard movement
        p.x += p.vx;
        p.y += p.vy;

        // Boundary bounce / wrap
        if (!p.isCustom) {
          if (p.x < 0) p.x = window.innerWidth;
          if (p.x > window.innerWidth) p.x = 0;
          if (p.y < 0) p.y = window.innerHeight;
          if (p.y > window.innerHeight) p.y = 0;
        }

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();

        return true;
      });

      // Draw constellation lines (Dark Mode only)
      if (theme === 'dark') {
        ctx.globalAlpha = 1;
        for (let i = 0; i < particles.length; i++) {
          const pi = particles[i];
          if (pi.isCustom) continue;

          for (let j = i + 1; j < particles.length; j++) {
            const pj = particles[j];
            if (pj.isCustom) continue;

            const dx = pi.x - pj.x;
            const dy = pi.y - pj.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < connectionDistance) {
              ctx.beginPath();
              ctx.moveTo(pi.x, pi.y);
              ctx.lineTo(pj.x, pj.y);
              ctx.strokeStyle = colors.lineColor(dist);
              ctx.lineWidth = 0.5;
              ctx.stroke();
            }
          }
        }
      }

      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(animate);
    };

    // Attach listeners
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mouseleave', handleMouseLeave);
    
    // Touch listeners
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);

    // Initial setup
    resizeCanvas();
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-1000"
    />
  );
};

export default InteractiveBackground;
