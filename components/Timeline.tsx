import React, { useEffect, useRef, useState } from 'react';
import { timelineData } from '../timelineData';
import type { TimelineItem } from '../types';
import AnimateOnScroll from './AnimateOnScroll';

const LogEntry: React.FC<{ item: TimelineItem }> = ({ item }) => {
  const ref = useRef<HTMLLIElement>(null);
  const [inFocus, setInFocus] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => setInFocus(entry.isIntersecting), { rootMargin: '-25% 0px -25% 0px' });
    seen.observe(ref.current!);
    return () => seen.disconnect();
  }, []);

  return (
    <li ref={ref} className={`entry ${inFocus ? 'in-focus' : ''}`}>
      <div className="shot">
        {item.image && !imageFailed
          ? <img src={item.image} alt="" loading="lazy" decoding="async" onError={() => setImageFailed(true)} />
          : <span aria-hidden="true">🚀</span>}
        <strong className="cond">{item.year}</strong>
      </div>
      <div>
        <h3 className="cond">{item.title}</h3>
        <p>{item.description}</p>
        <small>{item.category}</small>
      </div>
    </li>
  );
};

const Timeline: React.FC = () => (
  <section id="timeline" className="scene">
    <AnimateOnScroll>
      <h2 className="cond centered">Mission log</h2>
    </AnimateOnScroll>
    <ol className="log">
      {timelineData.map(item => <LogEntry key={`${item.year} ${item.title}`} item={item} />)}
    </ol>
  </section>
);

export default Timeline;
