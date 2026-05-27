import React from 'react';

const SpaceBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden z-0 bg-[#010828]">
      {/* Video Background served from CDN / CloudFront */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-45 mix-blend-screen scale-105"
      >
        <source src="https://assets.mixkit.co/videos/preview/mixkit-nebula-in-outer-space-40348-large.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Subtle overlays to enhance depth and readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#010828]/50 via-transparent to-[#010828]/80 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#010828_95%)] pointer-events-none" />
    </div>
  );
};

export default SpaceBackground;
