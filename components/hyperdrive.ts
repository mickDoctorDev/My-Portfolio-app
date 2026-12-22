const DURATION = 1150;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const k = clamp(v); return k * k * (3 - 2 * k); };
const easeInOut = (k: number) => (k < 0.5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2);

let cancel = () => {};

const drawRocket = (g: CanvasRenderingContext2D, flicker: number) => {
  // Nose points along +y, the direction of travel.
  const fire = g.createLinearGradient(0, -40, 0, -230 - flicker * 50);
  fire.addColorStop(0, '#fff');
  fire.addColorStop(0.2, '#c9b2ff');
  fire.addColorStop(1, '#8b4ff500');
  g.fillStyle = fire;
  g.beginPath(); g.moveTo(-15, -40); g.quadraticCurveTo(0, -330 - flicker * 60, 15, -40); g.fill();
  g.fillStyle = '#8b4ff5';
  for (const side of [-1, 1]) {
    g.beginPath(); g.moveTo(side * 20, 0); g.lineTo(side * 50, -46); g.lineTo(side * 46, -60); g.lineTo(side * 18, -36); g.fill();
  }
  g.fillStyle = '#a87c55';
  g.beginPath(); g.moveTo(-11, -38); g.lineTo(11, -38); g.lineTo(15, -50); g.lineTo(-15, -50); g.fill();
  g.fillStyle = '#f2ece0';
  g.beginPath(); g.moveTo(-22, -40); g.bezierCurveTo(-32, 10, -24, 44, 0, 70); g.bezierCurveTo(24, 44, 32, 10, 22, -40); g.fill();
  g.fillStyle = '#8b4ff5';
  g.beginPath(); g.moveTo(-18.5, 38); g.quadraticCurveTo(-12, 57, 0, 70); g.quadraticCurveTo(12, 57, 18.5, 38); g.fill();
  g.fillRect(-26, -20, 52, 6);
  g.fillStyle = '#20243a';
  g.beginPath(); g.arc(0, 10, 11, 0, 7); g.fill();
  g.fillStyle = '#8fc7ff';
  g.beginPath(); g.arc(0, 10, 7, 0, 7); g.fill();
};

/**
 * Jumps to a section behind a rocket at full speed. The page is dimmed while it moves,
 * because long stretches of content rushing past are what make people dizzy.
 */
export const travelTo = (id: string) => {
  const target = document.getElementById(id);
  if (!target) return;
  cancel();
  const from = window.scrollY;
  const to = Math.max(0, from + target.getBoundingClientRect().top - parseFloat(getComputedStyle(target).scrollMarginTop));
  if (Math.abs(to - from) < 80 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    target.scrollIntoView();
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.className = 'hyperdrive';
  canvas.setAttribute('aria-hidden', 'true');
  const ratio = Math.min(devicePixelRatio, 2);
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  document.body.append(canvas);
  const g = canvas.getContext('2d')!;

  const down = to > from ? 1 : -1;
  const size = Math.min(1.5, Math.max(0.95, w / 1000));
  const stars = Array.from({ length: Math.round(Math.min(150, 50 + w / 12)) }, () => ({
    x: Math.random() * w, y: Math.random() * h, depth: 0.3 + Math.random() * 0.7, violet: Math.random() < 0.35,
  }));

  let frame = 0, start = 0, last = 0;
  const finish = () => {
    cancelAnimationFrame(frame);
    canvas.remove();
    window.removeEventListener('wheel', finish);
    window.removeEventListener('touchstart', finish);
    cancel = () => {};
  };
  cancel = finish;
  // Anyone who scrolls takes the controls back.
  window.addEventListener('wheel', finish, { passive: true });
  window.addEventListener('touchstart', finish, { passive: true });

  const draw = (now: number) => {
    start ||= now;
    last ||= now;
    const k = clamp((now - start) / DURATION), dt = Math.min(now - last, 50);
    last = now;
    window.scrollTo(0, from + (to - from) * easeInOut(clamp((k - 0.14) / 0.68)));

    const cover = smooth(k / 0.18) * (1 - smooth((k - 0.78) / 0.22));
    const speed = smooth(k / 0.35) * (1 - smooth((k - 0.65) / 0.35));
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, w, h);
    g.fillStyle = `rgba(6,8,23,${cover * 0.94})`;
    g.fillRect(0, 0, w, h);

    g.lineCap = 'round';
    for (const s of stars) {
      const length = 4 + speed * 260 * s.depth;
      s.y -= down * (0.15 + speed * 3.4) * s.depth * dt;
      if (s.y < -length) s.y += h + length * 2;
      if (s.y > h + length) s.y -= h + length * 2;
      g.globalAlpha = cover * s.depth;
      g.strokeStyle = s.violet ? '#A78BFA' : '#F2EEE5';
      g.lineWidth = 0.8 + s.depth * 1.6;
      g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x, s.y + down * length); g.stroke();
    }

    g.globalAlpha = 1;
    // In from one edge, hangs mid-screen at top speed, out through the other.
    const reach = h / 2 + 320 * size, path = k * 2 - 1;
    g.translate(w / 2, h / 2 + down * reach * (0.18 * path + 0.82 * path ** 3));
    g.scale(size, size * down);
    drawRocket(g, Math.sin(now / 23));

    if (k < 1) { frame = requestAnimationFrame(draw); return; }
    finish();
    target.scrollIntoView();
  };
  frame = requestAnimationFrame(draw);
};
