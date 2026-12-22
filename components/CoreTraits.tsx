import React from 'react';
import AnimateOnScroll from './AnimateOnScroll';
import RollingNumber from './RollingNumber';

const traits = [
  {
    title: 'Tech leadership',
    description: 'Leading the Google Developer Group on Campus and organizing major tech conferences like Devfest Cloud Bangkok. Proven ability to guide communities and teams.',
    level: 95,
  },
  {
    title: 'Adaptive intelligence',
    description: 'Rapidly mastering new technologies. From C++ algorithms to full-stack Next.js and Flutter development. I adapt to the mission requirements instantly.',
    level: 98,
  },
  {
    title: 'Engineering mindset',
    description: "Deep foundation in algorithms (POSN Computer Camp) and problem-solving. I don't just write code; I engineer scalable, efficient solutions.",
    level: 92,
  },
];

const CoreTraits: React.FC = () => (
  <div className="traits">
    {traits.map(({ title, description, level }) => (
      <AnimateOnScroll key={title} animation="fade-in" className="trait" threshold={0.4}>
        <h3 className="cond">
          {title}
          <span><RollingNumber value={level} />%</span>
        </h3>
        <p>{description}</p>
        <div className="bar" style={{ '--level': level / 100 } as React.CSSProperties} />
      </AnimateOnScroll>
    ))}
  </div>
);

export default CoreTraits;
