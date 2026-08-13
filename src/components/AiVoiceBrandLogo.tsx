import React from 'react';

interface AiVoiceBrandLogoProps {
  className?: string;
  customLogoUrl?: string;
  brandBadge?: string;
  brandSubtitle?: string;
}

export const AiVoiceBrandLogo: React.FC<AiVoiceBrandLogoProps> = ({
  className = '',
  customLogoUrl,
  brandBadge,
  brandSubtitle,
}) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* 1. ANIMATED AI CHIP ICON OR CUSTOM UPLOADED LOGO */}
      <div className="relative flex items-center justify-center w-10 h-10 p-1.5 rounded-xl bg-slate-950 border border-indigo-400/60 shadow-[0_0_15px_rgba(129,140,248,0.3)] ring-1 ring-indigo-500/40 overflow-hidden shrink-0 group">
        {/* Background Glow */}
        <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/60 via-indigo-500/50 to-cyan-300/50 opacity-90 group-hover:opacity-100 transition-opacity blur-[2px]" />
        
        {customLogoUrl ? (
          <img
            src={customLogoUrl}
            alt="Logo"
            className="w-full h-full object-contain relative z-10"
          />
        ) : (
          /* Futuristic AI Neural CPU Chip SVG */
          <svg
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full relative z-10 drop-shadow-[0_0_12px_rgba(216,180,254,0.95)]"
          >
            <defs>
              <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f43f5e" />
                <stop offset="40%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
              <linearGradient id="waveGrad2" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="50%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#f472b6" />
              </linearGradient>
              <linearGradient id="barGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#c084fc" />
                <stop offset="50%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>

            {/* Outer CPU Microchip Pins */}
            <path d="M 30 10 L 30 22 M 50 10 L 50 22 M 70 10 L 70 22" stroke="url(#waveGrad1)" strokeWidth="4" strokeLinecap="round" />
            <path d="M 30 78 L 30 90 M 50 78 L 50 90 M 70 78 L 70 90" stroke="url(#waveGrad1)" strokeWidth="4" strokeLinecap="round" />
            <path d="M 10 30 L 22 30 M 10 50 L 22 50 M 10 70 L 22 70" stroke="url(#waveGrad2)" strokeWidth="4" strokeLinecap="round" />
            <path d="M 78 30 L 90 30 M 78 50 L 90 50 M 78 70 L 90 70" stroke="url(#waveGrad2)" strokeWidth="4" strokeLinecap="round" />

            {/* Main AI Core Frame */}
            <rect x="22" y="22" width="56" height="56" rx="14" fill="#020617" stroke="url(#waveGrad1)" strokeWidth="3.5" />
            
            {/* Inner Neural Circuit Lines */}
            <path d="M 35 35 L 50 50 L 65 35 M 35 65 L 50 50 L 65 65" stroke="url(#waveGrad2)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="animate-pulse" />
            
            {/* Glowing AI Core Nodes */}
            <circle cx="50" cy="50" r="7" fill="url(#barGrad)" className="animate-ping opacity-75" />
            <circle cx="50" cy="50" r="6" fill="#ffffff" />
            <circle cx="35" cy="35" r="3.5" fill="#22d3ee" />
            <circle cx="65" cy="35" r="3.5" fill="#f43f5e" />
            <circle cx="35" cy="65" r="3.5" fill="#a855f7" />
            <circle cx="65" cy="65" r="3.5" fill="#38bdf8" />
          </svg>
        )}

        {/* Top-Right Sparkle Dot */}
        <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-cyan-200 animate-ping opacity-90 z-20 shadow-[0_0_6px_#22d3ee]" />
      </div>

      {/* 2. LOGO TYPOGRAPHY & BRAND DETAILS */}
      <div className="flex items-center gap-2">
        {/* 'এআই' Badge */}
        <span className="relative inline-flex items-center justify-center px-2.5 py-0.5 text-[0.85em] font-black rounded-lg bg-gradient-to-r from-purple-500/40 via-fuchsia-500/40 to-pink-500/40 border border-purple-300/60 shadow-sm leading-none">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-200 via-pink-200 to-amber-200 font-extrabold">
            এআই
          </span>
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-pink-300 animate-ping opacity-90" />
        </span>

        {/* 'Bangla' */}
        <span className="font-black text-xl sm:text-2xl text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-indigo-300 to-cyan-300 tracking-tight">
          Bangla
        </span>
      </div>
    </div>
  );
};

