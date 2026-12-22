import React, { useEffect, useRef, useState } from 'react';

type School = 'PCSHSPL' | 'SAMSEN' | 'CHULA';
type Stop = { school: School; x: number; y: number; r: number; color: string; ring?: boolean };

const period: Record<School, string> = { PCSHSPL: '2018 – 2020', SAMSEN: '2021 – 2023', CHULA: '2024 – Present' };
const colors = { PCSHSPL: '#8FC7FF', SAMSEN: '#A78BFA', CHULA: '#F0A6CA' };

// Each route passes exactly through its three planets.
const wide = {
  viewBox: '0 0 1000 470',
  d: 'M90 370C210 410 240 200 340 220S400 335 500 325S760 150 890 120',
  stops: [
    { school: 'PCSHSPL', x: 90, y: 370, r: 34, color: colors.PCSHSPL },
    { school: 'SAMSEN', x: 500, y: 325, r: 44, color: colors.SAMSEN },
    { school: 'CHULA', x: 890, y: 120, r: 58, color: colors.CHULA, ring: true },
  ] as Stop[],
};
const tall = {
  viewBox: '0 0 400 620',
  d: 'M85 510C85 400 310 440 300 300S100 220 130 95',
  stops: [
    { school: 'PCSHSPL', x: 85, y: 510, r: 34, color: colors.PCSHSPL },
    { school: 'SAMSEN', x: 300, y: 300, r: 40, color: colors.SAMSEN },
    { school: 'CHULA', x: 130, y: 95, r: 50, color: colors.CHULA, ring: true },
  ] as Stop[],
};

const Flight: React.FC = () => {
  const section = useRef<HTMLElement>(null);
  const route = useRef<SVGPathElement>(null);
  const ship = useRef<SVGGElement>(null);
  const [isNarrow, setIsNarrow] = useState(() => matchMedia('(max-width: 820px)').matches);
  const [reached, setReached] = useState(1);
  const { viewBox, d, stops } = isNarrow ? tall : wide;

  useEffect(() => {
    const query = matchMedia('(max-width: 820px)');
    const onChange = () => setIsNarrow(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const path = route.current!;
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;
    // How far along the route each planet sits, 0 to 1.
    const arrivals = stops.map(({ x, y }) => {
      let best = 0, nearest = Infinity;
      for (let i = 0; i <= 200; i++) {
        const p = path.getPointAtLength(length * i / 200);
        const gap = Math.hypot(p.x - x, p.y - y);
        if (gap < nearest) { nearest = gap; best = i / 200; }
      }
      return best;
    });

    const update = () => {
      const { top, height } = section.current!.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -top / (height - window.innerHeight)));
      const at = length * progress;
      const here = path.getPointAtLength(at);
      const behind = path.getPointAtLength(Math.max(0, at - 2));
      const ahead = path.getPointAtLength(Math.min(length, at + 2));
      const angle = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI;
      path.style.strokeDashoffset = `${length - at}`;
      ship.current!.setAttribute('transform', `translate(${here.x} ${here.y}) rotate(${angle})`);
      setReached(arrivals.filter(a => progress >= a - 0.02).length);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [stops]);

  return (
    <section id="journey" className="flight" ref={section}>
      <div className="flight-view">
        <h2 className="cond">The journey so far</h2>
        <svg viewBox={viewBox} role="img" aria-label={`Flight path: ${stops.map(s => `${s.school} ${period[s.school]}`).join(', then ')}`}>
          <defs>
            {stops.map(({ school, color }) => (
              <radialGradient key={school} id={`planet-${school}`} cx="32%" cy="28%" r="85%">
                <stop offset="0" stopColor="#fff" />
                <stop offset=".28" stopColor={color} />
                <stop offset="1" stopColor="#141a38" />
              </radialGradient>
            ))}
          </defs>
          <path d={d} className="route-ahead" />
          <path d={d} className="route" ref={route} />
          {stops.map(({ school, x, y, r, color, ring }, i) => (
            <g key={school} className={`planet ${i < reached ? 'reached' : ''}`}>
              <circle cx={x} cy={y} r={r * 1.7} fill={color} className="halo" />
              <circle cx={x} cy={y} r={r} fill={`url(#planet-${school})`} />
              {ring && <ellipse cx={x} cy={y} rx={r * 1.65} ry={r * 0.36} transform={`rotate(-18 ${x} ${y})`} className="ring" />}
              <text x={x} y={y + r + 40} className="cond">{school}</text>
              <text x={x} y={y + r + 62} className="years">{period[school]}</text>
            </g>
          ))}
          <g ref={ship}>
            <path d="M-20-5L-36 0L-20 5Z" fill="#A78BFA" />
            <path d="M-12-7L-24-16L-20 0L-24 16L-12 7Z" fill="#A78BFA" />
            <path d="M-20-8H4Q20-6 28 0Q20 6 4 8H-20Z" fill="#F2EEE5" />
            <circle cx="6" cy="0" r="4" fill="#060817" />
          </g>
        </svg>
      </div>
    </section>
  );
};

export default Flight;
