import React from 'react';
import { FacebookIcon, GitHubIcon, InstagramIcon, LinkedInIcon } from './Icons';

const links = [
  { label: 'GitHub', url: 'https://github.com/mickDoctorDev/', Icon: GitHubIcon },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/noppawat-lor/', Icon: LinkedInIcon },
  { label: 'Instagram', url: 'https://www.instagram.com/nop_mick', Icon: InstagramIcon },
  { label: 'Facebook', url: 'https://www.facebook.com/nph.wrrth.n.hlx.ying.yng.phisal', Icon: FacebookIcon },
];

const SocialLinks: React.FC = () => (
  <div className="social-links">
    {links.map(({ label, url, Icon }) => (
      <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}><Icon /></a>
    ))}
  </div>
);

export default SocialLinks;
