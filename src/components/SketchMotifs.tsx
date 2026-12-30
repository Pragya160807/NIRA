import React, { useState } from 'react';

export const SKETCH_ASSETS = {
  hero: '/src/assets/images/hero_water_landscape_1798129672693.jpg',
  aquifer: '/src/assets/images/sketch_rain_aquifer_1798129675751.jpg',
  pond: '/src/assets/images/sketch_pond_restoration_1798129676387.jpg',
  farm: '/src/assets/images/sketch_farm_harvesting_1798129676861.jpg',
  watershed: '/src/assets/images/sketch_community_watershed_1798129676453.jpg',
} as const;

export const NiraMark: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Flat 2D ink offset splash shadow */}
    <path
      d="M25.5 7.5C25.5 7.5 11.5 21 11.5 30.2C11.5 37.8 17.6 43 25.5 43C33.4 43 39.5 37.8 39.5 30.2C39.5 21 25.5 7.5 25.5 7.5Z"
      fill="#A8C9E2"
    />

    {/* Playful splash crown lines on left & right */}
    <path
      d="M7.5 23.5C5.8 21.5 5 19.6 4.8 18"
      stroke="#287C91"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M10.5 19C9.5 17.2 9.1 15.8 9.2 14.3"
      stroke="#263F46"
      strokeWidth="1.9"
      strokeLinecap="round"
    />

    {/* Main curling droplet silhouette */}
    <path
      d="M24 5.5C24 5.5 9.8 19.4 9.8 28.8C9.8 36.4 16 42 24 42C32 42 38.2 36.4 38.2 28.8C38.2 19.4 24 5.5 24 5.5Z"
      fill="#DCEFEB"
      stroke="#263F46"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Deep teal lower rolling wave fill */}
    <path
      d="M10.2 30.5C13.6 26.8 17.2 26.8 20.6 30.2C24.2 33.8 28.2 33.8 31.8 29.8C34.2 27.1 36.2 27.2 38 29.4C37.4 36.8 31.4 41.8 24 41.8C16.6 41.8 10.6 36.8 10.2 30.5Z"
      fill="#287C91"
    />

    {/* Crisp hand-drawn crest highlight curl */}
    <path
      d="M13 31.2C15.8 28.6 18.6 28.7 21.4 31.4C24.6 34.4 28.6 34.2 31.8 30.9C33.4 29.2 35.1 28.8 36.8 29.6"
      stroke="#F7FBFA"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M16.2 36.2C19.4 38 23.6 38.4 27.8 37.2C30 36.5 31.8 35.4 33.2 34.2"
      stroke="#A8C9E2"
      strokeWidth="1.9"
      strokeLinecap="round"
    />

    {/* Glossy cartoon highlight swoosh */}
    <path
      d="M16.5 23.5C16.2 20 17.8 16.5 20.8 13.8"
      stroke="#FFFFFF"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <circle cx="15.7" cy="26.2" r="1.4" fill="#FFFFFF" />

    {/* Tiny sprouting sage leaf on top-right — nature + water balance */}
    <path
      d="M27.8 11.8C30.2 6.8 36.4 5.5 39.2 7.2C38 11.8 33.2 14.5 27.8 11.8Z"
      fill="#9DBB9A"
      stroke="#263F46"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    <path
      d="M28.6 11.5C31.5 10.2 34.2 9.2 36.6 8.5"
      stroke="#263F46"
      strokeWidth="1.4"
      strokeLinecap="round"
    />

    {/* Playful rising sparkle bubbles */}
    <circle
      cx="40.5"
      cy="16.5"
      r="2.4"
      fill="#DCEFEB"
      stroke="#263F46"
      strokeWidth="1.5"
      className="anim-bubble"
    />
    <circle
      cx="43.5"
      cy="22.8"
      r="1.5"
      fill="#FFFFFF"
      stroke="#287C91"
      strokeWidth="1.3"
      className="anim-bubble-delayed"
    />
  </svg>
);

export const TinyFishSketch: React.FC<{ className?: string; flip?: boolean }> = ({
  className = 'w-11 h-6',
  flip = false,
}) => (
  <svg
    viewBox="0 0 56 28"
    fill="none"
    className={className}
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
    aria-hidden="true"
  >
    {/* Tail wagging */}
    <g className="anim-tail">
      <path
        d="M36 14L47 7.5C46 11.5 46 16.5 47 20.5L36 14Z"
        stroke="#263F46"
        strokeWidth="1.7"
        strokeLinejoin="round"
        fill="#DCEFEB"
      />
    </g>
    {/* Body */}
    <path
      d="M9 14C15 6.5 29 6.5 37 14C29 21.5 15 21.5 9 14Z"
      stroke="#263F46"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="#F7FBFA"
    />
    {/* Fin */}
    <path
      d="M21 9.5C22.5 5.5 26 5.5 27.5 9"
      stroke="#287C91"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Stripe doodles */}
    <path d="M24 10.5C23 13 23 15 24 17.5" stroke="#A8C9E2" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M29 11.5C28.2 13.2 28.2 14.8 29 16.5" stroke="#9DBB9A" strokeWidth="1.5" strokeLinecap="round" />
    {/* Eye */}
    <circle cx="16.5" cy="13" r="1.4" fill="#263F46" />
    {/* Little bubble */}
    <circle cx="5.5" cy="10" r="1.5" stroke="#287C91" strokeWidth="1.2" className="anim-bubble" />
  </svg>
);

export const SwimmingFishLane: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`relative w-full h-11 overflow-hidden pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    {/* Hand-drawn wave line */}
    <svg
      viewBox="0 0 1200 28"
      preserveAspectRatio="none"
      className="absolute inset-x-0 bottom-1 w-full h-7 text-[#A8C9E2]"
      fill="none"
    >
      <path
        d="M0 16 C60 6, 120 24, 180 14 C240 4, 300 24, 360 15 C420 6, 480 24, 540 14 C600 4, 660 24, 720 15 C780 6, 840 24, 900 14 C960 4, 1020 24, 1080 15 C1140 6, 1170 20, 1200 14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="10 6"
      />
      <path
        d="M0 22 C80 16, 160 26, 240 20 C320 14, 400 26, 480 20 C560 14, 640 26, 720 20 C800 14, 880 26, 960 20 C1040 14, 1120 26, 1200 20"
        stroke="#287C91"
        strokeOpacity="0.35"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>

    {/* Swimming fish 1 (moving right) */}
    <div className="absolute top-1 left-0 anim-swim-right w-full">
      <TinyFishSketch className="w-11 h-6" flip />
    </div>

    {/* Swimming fish 2 (smaller, slower, moving left) */}
    <div className="absolute top-3.5 left-0 anim-swim-left w-full opacity-80">
      <TinyFishSketch className="w-8 h-5" flip />
    </div>
  </div>
);

export const SketchArrow: React.FC<{
  className?: string;
  direction?: 'right' | 'down-right';
}> = ({ className = '', direction = 'right' }) => {
  if (direction === 'down-right') {
    return (
      <svg
        viewBox="0 0 64 44"
        fill="none"
        className={`w-14 h-10 text-[#287C91] anim-arrow-nudge ${className}`}
        aria-hidden="true"
      >
        <path
          d="M6 8 C22 8, 36 16, 52 34"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="anim-dash-flow"
        />
        <path
          d="M42 32 L53 35 L51 23"
          stroke="#263F46"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 68 28"
      fill="none"
      className={`w-14 h-6 text-[#287C91] anim-arrow-nudge ${className}`}
      aria-hidden="true"
    >
      <path
        d="M4 18 C20 6, 40 20, 60 12"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="anim-dash-flow"
      />
      <path
        d="M51 6 L61 12 L53 20"
        stroke="#263F46"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const SketchSquiggle: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 180 14"
    fill="none"
    preserveAspectRatio="none"
    className={`w-full h-3 text-[#9DBB9A] ${className}`}
    aria-hidden="true"
  >
    <path
      d="M2 8 C26 2, 52 13, 82 7 C112 1, 144 12, 178 6"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

export const WaveDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 320 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-full max-w-xs h-6 text-[#287C91] ${className}`}
    aria-hidden="true"
  >
    <path
      d="M4 13C24 6 44 20 64 13C84 6 104 20 124 13C144 6 164 20 184 13C204 6 224 20 244 13C264 6 284 20 316 13"
      stroke="#A8C9E2"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M148 11C153 6.5 161 6.5 166 11C161 15.5 153 15.5 148 11Z"
      stroke="#263F46"
      strokeWidth="1.5"
      fill="#DCEFEB"
    />
    <g className="anim-tail">
      <path d="M166 11L172 7.5V14.5L166 11Z" stroke="#263F46" strokeWidth="1.5" fill="#DCEFEB" />
    </g>
    <circle cx="154" cy="10.5" r="1" fill="#263F46" />
  </svg>
);

export const SketchImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
}> = ({ src, alt, className = '', containerClassName = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center sketch-card-aqua p-8 text-center ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <NiraMark className="w-10 h-10 mb-3 opacity-85" />
        <WaveDivider className="max-w-[160px]" />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${containerClassName}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`sketch-blend w-full h-full object-contain ${className}`}
      />
    </div>
  );
};
