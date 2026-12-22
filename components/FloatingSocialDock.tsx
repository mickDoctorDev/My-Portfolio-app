import React, { useEffect, useRef } from 'react';
import { GitHubIcon, LinkedInIcon, InstagramIcon, FacebookIcon } from './Icons';

interface Bubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  wobble: number;
  wobbleSpeed: number;
  wobbleRange: number;
}

const FloatingSocialDock: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  // Physics chase refs
  const offsets = useRef<number[]>([0, 0, 0, 0]);
  const targetOffset = useRef<number>(0);
  const lastScrollY = useRef<number>(0);
  const scrollVelocity = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let bubbles: Bubble[] = [];

    // Resize Canvas vertically
    const resizeCanvas = () => {
      canvas.width = 160;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initial scroll setup
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const diff = currentScrollY - lastScrollY.current;
      lastScrollY.current = currentScrollY;

      // Calculate scroll velocity and target offset (clamped to prevent massive offsets)
      scrollVelocity.current = diff;
      targetOffset.current = Math.max(-150, Math.min(150, targetOffset.current - diff * 0.6));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Spawn high-fidelity glass bubbles
    const spawnBubble = (x: number, y: number, isScrollingDown: boolean) => {
      const spawnY = isScrollingDown ? y - 24 : y + 24;
      const vy = isScrollingDown ? (-Math.random() * 2 - 1) : (Math.random() * 2 + 1);

      bubbles.push({
        x: x + (Math.random() - 0.5) * 20,
        y: spawnY + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 0.6,
        vy: vy,
        radius: Math.random() * 5 + 3, // 3px to 8px bubble size
        alpha: Math.random() * 0.45 + 0.45,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.05 + 0.03,
        wobbleRange: Math.random() * 4 + 2
      });
    };

    // Physics & Particle animation loop running at 60fps
    const animate = () => {
      // 1. Decay the target scroll offset back to 0 (fluid resistance)
      targetOffset.current += (0 - targetOffset.current) * 0.07;
      // Decay scroll velocity back to 0 (fluid drag)
      scrollVelocity.current += (0 - scrollVelocity.current) * 0.08;

      // 2. Liquid spring chain chase logic (baby fish tracking the mother)
      // Icon 0 tracks the scroll target immediately
      offsets.current[0] += (targetOffset.current - offsets.current[0]) * 0.09;
      // Icons 1, 2, 3 chase the preceding icon with increasing lag (dampening)
      offsets.current[1] += (offsets.current[0] - offsets.current[1]) * 0.075;
      offsets.current[2] += (offsets.current[1] - offsets.current[2]) * 0.06;
      offsets.current[3] += (offsets.current[2] - offsets.current[3]) * 0.045;

      // 3. Direct DOM styling injection to prevent expensive React re-renders at 60fps
      buttonRefs.current.forEach((btn, index) => {
        if (btn) {
          btn.style.transform = `translateY(${offsets.current[index]}px)`;
        }
      });

      // 4. Update and render trailing bubbles in Canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const isMobile = window.innerWidth < 768;
      // Center coordinates inside 160px canvas matching dock's right anchor
      const baseCenterX = 160 - (isMobile ? 24 + 24 : 32 + 24);

      // Spawn bubble trails if there is active movement (inertia displacement)
      offsets.current.forEach((offset, index) => {
        const baseY = 112 + index * 64 + 24; // Button Y center relative to viewport
        const currentY = baseY + offset;

        // Spawn bubbles proportional to absolute offset differences (chase drag)
        const displacementDiff = Math.abs(offset - (offsets.current[index - 1] ?? targetOffset.current));
        if (displacementDiff > 1.2 && Math.random() < 0.25) {
          const isScrollingDown = scrollVelocity.current >= 0;
          spawnBubble(baseCenterX, currentY, isScrollingDown);
        }
      });

      // Update bubble particles
      bubbles = bubbles.filter((p) => {
        p.y += p.vy; // Float up or down
        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 0.08; // wobble sine drift
        p.alpha -= 0.007; // Fade out slowly

        if (p.alpha <= 0 || p.y < 0 || p.y > canvas.height) return false;

        // Draw transparent liquid bubble
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(111, 255, 0, ${p.alpha * 0.4})`; // Neon highlight stroke
        ctx.fillStyle = `rgba(239, 244, 255, ${p.alpha * 0.05})`; // Very faint cream fill
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fill();

        // Draw high-fidelity white glossy reflection highlight in bubble's top-left quadrant
        ctx.beginPath();
        ctx.arc(p.x - p.radius * 0.35, p.y - p.radius * 0.35, p.radius * 0.16, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.8})`;
        ctx.fill();

        return true;
      });

      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const socialLinks = [
    { icon: <GitHubIcon className="w-5 h-5 animate-pulse" />, url: "https://github.com/mickDoctorDev/", label: "GitHub" },
    { icon: <LinkedInIcon className="w-5 h-5" />, url: "https://www.linkedin.com/in/noppawat-loryingyongphaisal-129808343", label: "LinkedIn" },
    { icon: <InstagramIcon className="w-5 h-5" />, url: "https://www.instagram.com/nop_mick", label: "Instagram" },
    { icon: <FacebookIcon className="w-5 h-5" />, url: "https://www.facebook.com/nph.wrrth.n.hlx.ying.yng.phisal", label: "Facebook" }
  ];

  return (
    <>
      {/* High-performance background overlay canvas for liquid bubble rendering */}
      <canvas
        ref={canvasRef}
        className="fixed top-0 right-0 h-screen w-[160px] pointer-events-none z-40"
      />

      {/* Floating social dock */}
      <div
        ref={containerRef}
        className="fixed top-28 right-6 z-50 flex flex-col gap-4 select-none pointer-events-none md:right-8"
      >
        {socialLinks.map((link, index) => (
          <a
            key={link.label}
            ref={(el) => { buttonRefs.current[index] = el; }}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-glass pointer-events-auto w-12 h-12 rounded-full flex items-center justify-center text-cream hover:text-neon hover:border-neon/40 hover:shadow-[0_0_20px_rgba(111,255,0,0.35)] transition-all duration-300 shadow-[0_4px_25px_rgba(0,0,0,0.4)]"
            aria-label={link.label}
          >
            {link.icon}
          </a>
        ))}
      </div>
    </>
  );
};

export default FloatingSocialDock;
