import React, { useEffect, useRef, useState } from 'react';

const LEAVE = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/** Shown once on arrival: a see-through grey screen drops in, then a 3D rocket dives past with "Slide Down!!" behind it. */
const SlideDown: React.FC = () => {
  const host = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<'waiting' | 'playing' | 'leaving' | 'done'>(
    () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'waiting'),
  );

  useEffect(() => {
    if (stage === 'done') return;
    let isGone = false;
    let stop = () => {};
    // Without WebGL the screen and the words still play, only the rocket is missing.
    import('./rocketDive')
      .then(({ createRocketDive }) => createRocketDive(host.current!))
      .then(dive => {
        if (isGone) { dive.dispose(); return; }
        stop = dive.dispose;
        dive.start();
      })
      .catch(error => console.warn('Rocket dive unavailable.', error))
      .finally(() => { if (!isGone) setStage(s => (s === 'waiting' ? 'playing' : s)); });

    // It never blocks: the first scroll, tap or key goes to the page and clears the screen.
    const leave = () => setStage(s => (s === 'waiting' ? 'done' : s === 'playing' ? 'leaving' : s));
    LEAVE.forEach(type => window.addEventListener(type, leave, { passive: true }));
    return () => {
      isGone = true;
      stop();
      LEAVE.forEach(type => window.removeEventListener(type, leave));
    };
  }, [stage === 'done']);

  if (stage === 'done') return null;
  return (
    <div
      className={`slide-down ${stage}`}
      aria-hidden="true"
      onAnimationEnd={e => { if (e.target === e.currentTarget) setStage('done'); }}
      onTransitionEnd={e => { if (e.target === e.currentTarget) setStage('done'); }}
    >
      <strong className="cond">Slide Down!!</strong>
      <div className="slide-down-rocket" ref={host} />
    </div>
  );
};

export default SlideDown;
