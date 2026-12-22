import React, { useEffect, useRef } from 'react';
import normalSrc from '../assets/images/mick.webp';
import suitSrc from '../assets/images/mick-suit.webp';

const W = 1200, H = 1218;

/** Everyday photo; a blob trail behind the pointer reveals the space suit. Both photos share one pose and frame. */
const Portrait: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext('2d')!;
    const layer = document.createElement('canvas');
    layer.width = W; layer.height = H;
    const lg = layer.getContext('2d')!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const load = (src: string) => { const img = new Image(); img.src = src; return img; };
    const normal = load(normalSrc), suit = load(suitSrc);

    let blobs: { x: number; y: number; life: number; phase: number }[] = [];
    let lastMove = -Infinity, last = 0, raf = 0;

    const add = (x: number, y: number) => {
      blobs.push({ x, y, life: 1, phase: Math.random() * 7 });
      if (blobs.length > 120) blobs.shift();
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      lastMove = performance.now();
      add((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height);
    };
    const trace = (c: CanvasRenderingContext2D, t: number) => {
      c.beginPath();
      for (const b of blobs) {
        for (let i = 0; i <= 18; i++) {
          const a = i / 18 * Math.PI * 2;
          const radius = 200 * b.life * (1 + 0.18 * Math.sin(a * 3 + b.phase + t / 300));
          c[i ? 'lineTo' : 'moveTo'](b.x + Math.cos(a) * radius, b.y + Math.sin(a) * radius);
        }
        c.closePath();
      }
    };

    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(t - last, 100);
      last = t;
      // Nobody is pointing at it: sweep on its own so the effect is discoverable.
      if (!calm && t - lastMove > 2500) add(600 + Math.sin(t / 900) * 280, 480 + Math.sin(t / 620) * 215);
      for (const b of blobs) b.life -= dt / 830;
      blobs = blobs.filter(b => b.life > 0);

      g.clearRect(0, 0, W, H);
      if (!normal.complete || !normal.naturalWidth) return;
      g.drawImage(normal, 0, 0, W, H);
      if (!blobs.length || !suit.complete || !suit.naturalWidth) return;
      g.globalCompositeOperation = 'destination-out';
      trace(g, t);
      g.fill();
      g.globalCompositeOperation = 'source-over';
      lg.clearRect(0, 0, W, H);
      lg.save();
      trace(lg, t);
      lg.clip();
      lg.drawImage(suit, 0, 0, W, H);
      lg.restore();
      g.drawImage(layer, 0, 0);
    };

    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(draw);
    });
    visible.observe(canvas);
    canvas.addEventListener('pointermove', onMove);
    return () => {
      visible.disconnect();
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onMove);
    };
  }, []);

  return <canvas ref={ref} width={W} height={H} role="img" aria-label="Mick smiling while coding on a laptop" />;
};

export default Portrait;
