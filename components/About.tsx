import React from 'react';
import AnimateOnScroll from './AnimateOnScroll';
import CoreTraits from './CoreTraits';

const About: React.FC = () => (
  <section id="about" className="scene about">
    <div>
      <AnimateOnScroll>
        <h2 className="cond">My cosmic journey</h2>
      </AnimateOnScroll>
      <p>
        Hello! I'm Mick, a passionate full stack developer with creative and innovative skills charting my course through the digital cosmos. My journey began with a curiosity for how beautiful interfaces come to life, and it has since evolved into a full-blown mission to build seamless, user-centric web experiences.
      </p>
      <p>
        With a strong command of modern web technologies, I love crafting responsive and dynamic applications. From the smallest component to the overall architecture, I am dedicated to writing clean, efficient, and scalable code. Let's build something amazing together and launch it into the web-iverse!
      </p>
    </div>
    <CoreTraits />
  </section>
);

export default About;
