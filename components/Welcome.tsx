import React, { useState } from 'react';
import { GitHubIcon, LinkedInIcon, FacebookIcon, InstagramIcon } from './Icons';
import Astronaut from './Astronaut';
import RocketAnimation from './RocketAnimation';

interface WelcomeProps {
    onEnter: () => void;
    onOpenPortfolio: () => void;
}

const Welcome: React.FC<WelcomeProps> = ({ onEnter, onOpenPortfolio }) => {
    const [isLaunching, setIsLaunching] = useState(false);

    const handleEnter = () => {
        setIsLaunching(true);
    };

    const handleAnimationComplete = () => {
        onEnter();
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen text-center relative z-50 px-4">
            <div className="absolute inset-0 -z-10 w-full h-full overflow-hidden">
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover scale-105 pointer-events-none"
                >
                    <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260331_151551_992053d1-3d3e-4b8c-abac-45f22158f411.mp4" type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-[#010828]/65" />
            </div>

            {isLaunching && <RocketAnimation onComplete={handleAnimationComplete} />}

            <div className={`transition-opacity duration-1000 ${isLaunching ? 'opacity-0' : 'opacity-100'} flex flex-col items-center`}>
                {/* Central Content */}
                <div className="mb-8 relative group">
                    <div className="absolute inset-0 bg-neon/15 blur-[100px] rounded-full animate-pulse"></div>
                    <div className="relative pointer-events-none transform hover:scale-105 transition-transform duration-500">
                        <Astronaut />
                    </div>
                </div>

                <h1 className="text-3xl sm:text-5xl md:text-7xl font-grotesk uppercase tracking-wider text-cream mb-2 select-none animate-[fadeIn_1s_ease-out] drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
                    Welcome to My Universe
                </h1>

                {/* Accent cursive overlay text in Condiment font & neon color */}
                <p className="text-lg md:text-3xl font-condiment text-neon tracking-wide mb-8 transform -rotate-1 select-none animate-[fadeIn_1.2s_ease-out]">
                    Exploring the cosmic canvas of code
                </p>

                <p className="font-mono text-cream/70 text-sm sm:text-base md:text-xl mb-12 max-w-2xl mx-auto leading-relaxed select-none animate-[fadeIn_1.5s_ease-out]">
                    Explore the galaxy of code, creativity, and innovation.
                </p>

                {/* Social Media Links styled with liquid-glass */}
                <div className="flex space-x-6 mb-12 animate-[slideUp_1s_ease-out]">
                    <a
                        href="https://github.com/mickDoctorDev/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="liquid-glass w-14 h-14 rounded-full flex items-center justify-center text-cream hover:text-neon transform hover:scale-125 transition-all duration-300 shadow-[0_4px_30px_rgba(0,0,0,0.2)]"
                        aria-label="GitHub"
                    >
                        <GitHubIcon className="w-6 h-6" />
                    </a>
                    <a
                        href="https://www.linkedin.com/in/noppawat-loryingyongphaisal-129808343"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="liquid-glass w-14 h-14 rounded-full flex items-center justify-center text-cream hover:text-neon transform hover:scale-125 transition-all duration-300 shadow-[0_4px_30px_rgba(0,0,0,0.2)]"
                        aria-label="LinkedIn"
                    >
                        <LinkedInIcon className="w-6 h-6" />
                    </a>
                    <a
                        href="https://www.instagram.com/nop_mick"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="liquid-glass w-14 h-14 rounded-full flex items-center justify-center text-cream hover:text-neon transform hover:scale-125 transition-all duration-300 shadow-[0_4px_30px_rgba(0,0,0,0.2)]"
                        aria-label="Instagram"
                    >
                        <InstagramIcon className="w-6 h-6" />
                    </a>
                    <a
                        href="https://www.facebook.com/nph.wrrth.n.hlx.ying.yng.phisal"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="liquid-glass w-14 h-14 rounded-full flex items-center justify-center text-cream hover:text-neon transform hover:scale-125 transition-all duration-300 shadow-[0_4px_30px_rgba(0,0,0,0.2)]"
                        aria-label="Facebook"
                    >
                        <FacebookIcon className="w-6 h-6" />
                    </a>
                </div>

                {/* Navigation Buttons styled with liquid-glass */}
                <div className="flex flex-col md:flex-row gap-6 animate-[slideUp_1.5s_ease-out]">
                    <button
                        onClick={handleEnter}
                        className="liquid-glass group relative px-6 py-4 md:px-10 md:py-5 rounded-full text-cream font-grotesk uppercase tracking-widest text-sm md:text-lg shadow-[0_0_20px_rgba(111,255,0,0.12)] hover:shadow-[0_0_35px_rgba(111,255,0,0.35)] hover:scale-110 transition-all duration-300"
                    >
                        <span className="relative z-10 flex items-center gap-2 group-hover:text-neon transition-colors">
                            🚀 Enter Website
                        </span>
                    </button>

                    <button
                        onClick={onOpenPortfolio}
                        className="liquid-glass group relative px-6 py-4 md:px-10 md:py-5 rounded-full text-cream font-grotesk uppercase tracking-widest text-sm md:text-lg shadow-[0_0_20px_rgba(111,255,0,0.08)] hover:shadow-[0_0_35px_rgba(111,255,0,0.25)] hover:scale-105 transition-all duration-300"
                    >
                        <span className="relative z-10 flex items-center gap-2 group-hover:text-neon transition-colors">
                            📚 Portfolio มัธยม
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Welcome;
