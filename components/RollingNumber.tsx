import React, { useEffect, useRef, useState } from 'react';

/** Digits roll up once, when the number first scrolls into view. */
const RollingNumber: React.FC<{ value: number }> = ({ value }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [landed, setLanded] = useState(false);

  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setLanded(true);
      seen.disconnect();
    }, { threshold: 0.6 });
    seen.observe(ref.current!);
    return () => seen.disconnect();
  }, []);

  return (
    <span className="odo" ref={ref} role="img" aria-label={String(value)}>
      {[...String(value)].map((digit, i) => (
        <span key={i}>
          {/* The final digit sets the column width, so a "1" stays narrow. */}
          <i>{digit}</i>
          <span style={{ transitionDelay: `${i * 0.12}s`, transform: `translate(-50%, -${landed ? (10 + Number(digit)) * 1.1 : 0}em)` }}>
            {Array.from({ length: 20 }, (_, n) => <i key={n}>{n % 10}</i>)}
          </span>
        </span>
      ))}
    </span>
  );
};

export default RollingNumber;
