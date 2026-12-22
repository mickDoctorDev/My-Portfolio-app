import React, { useEffect, useRef } from 'react';

const Sky: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext('2d')!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stars = Array.from({ length: 190 }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + 0.3, phase: Math.random() * 7,
    }));
    let shots: { x: number; y: number; born: number; len: number }[] = [];
    let nextShot = 0;
    let raf = 0;

    const draw = (t: number) => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      g.clearRect(0, 0, w, h);

      for (const s of stars) {
        g.globalAlpha = calm ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + s.phase));
        g.fillStyle = s.phase > 6 ? '#A78BFA' : '#F2EEE5';
        // Barely drifts with scroll: stronger parallax made people dizzy.
        const y = calm ? s.y * h : (((s.y * h - window.scrollY * s.r * 0.03) % h) + h) % h;
        g.fillRect(s.x * w, y, s.r * 1.5, s.r * 1.5);
      }

      if (!calm) {
        if (t > nextShot) {
          shots.push({ x: w * (0.2 + Math.random() * 0.9), y: h * Math.random() * 0.5, born: t, len: 90 + Math.random() * 130 });
          nextShot = t + 900 + Math.random() * 1800;
        }
        shots = shots.filter(s => t - s.born < 1100);
        for (const s of shots) {
          const k = (t - s.born) / 1100;
          const x = s.x - k * 420, y = s.y + k * 250;
          const tx = x + s.len * 0.86, ty = y - s.len * 0.51;
          const tail = g.createLinearGradient(x, y, tx, ty);
          tail.addColorStop(0, '#fff');
          tail.addColorStop(0.3, '#A78BFA');
          tail.addColorStop(1, '#A78BFA00');
          g.globalAlpha = Math.sin(Math.max(0, k) * Math.PI);
          g.strokeStyle = tail;
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(tx, ty);
          g.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <div className="sky" aria-hidden="true"><canvas ref={ref} /></div>;
};

export default Sky;
