import React from 'react';
import SocialLinks from './SocialLinks';

const Footer: React.FC = () => (
  <footer className="footer">
    <SocialLinks />
    <p>&copy; {new Date().getFullYear()} Nop_mick. All rights reserved in this galaxy.</p>
  </footer>
);

export default Footer;
