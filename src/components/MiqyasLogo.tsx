import React from 'react';

interface MiqyasLogoProps {
  size?: number;
  className?: string;
  rounded?: string;
}

/**
 * Exact Miqyas flat Royal Purple (#7C3AED) icon:
 * Crisp pure white angled 45-degree drafting set-square with inner triangular cutout,
 * negative-space ruler ticks along the top-left and right edges,
 * bottom-left hypotenuse pixel notches, and 5 dissolving white squares.
 */
export const MiqyasLogo: React.FC<MiqyasLogoProps> = ({
  size = 40,
  className = '',
  rounded = 'rounded-xl',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${rounded} shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect width="100" height="100" rx="22" fill="#7C3AED" />
      <defs>
        <mask id="miqyas-ruler-cutout">
          <rect width="100" height="100" fill="black" />
          {/* Outer 45-degree set-square pointing top-right */}
          <polygon points="84,14 17,50 52,86" fill="white" />
          {/* Inner triangular cutout */}
          <polygon points="64,36 37,51 50,65" fill="black" />
          {/* Bottom-left hypotenuse pixel notches */}
          <polygon points="31,64 36,59 39,62 34,67" fill="black" />
          <polygon points="40,73 45,68 48,71 43,76" fill="black" />
          {/* Ruler ticks along top-left edge (17,50 -> 84,14) */}
          <g stroke="black" strokeWidth="1.35" strokeLinecap="butt">
            <line x1="22.5" y1="47.0" x2="24.2" y2="50.1" />
            <line x1="26.0" y1="45.1" x2="27.0" y2="47.0" />
            <line x1="29.5" y1="43.3" x2="31.2" y2="46.4" />
            <line x1="33.0" y1="41.4" x2="34.0" y2="43.3" />
            <line x1="36.5" y1="39.5" x2="38.2" y2="42.6" />
            <line x1="40.0" y1="37.6" x2="41.0" y2="39.5" />
            <line x1="43.5" y1="35.7" x2="45.2" y2="38.8" />
            <line x1="47.0" y1="33.9" x2="48.0" y2="35.8" />
            <line x1="50.5" y1="32.0" x2="52.2" y2="35.1" />
            <line x1="54.0" y1="30.1" x2="55.0" y2="32.0" />
            <line x1="57.5" y1="28.2" x2="59.2" y2="31.3" />
            <line x1="61.0" y1="26.3" x2="62.0" y2="28.2" />
            <line x1="64.5" y1="24.5" x2="66.2" y2="27.6" />
            <line x1="68.0" y1="22.6" x2="69.0" y2="24.5" />
            <line x1="71.5" y1="20.7" x2="73.2" y2="23.8" />
            {/* Ruler ticks along right edge (84,14 -> 52,86) */}
            <line x1="78.8" y1="25.7" x2="75.5" y2="24.2" />
            <line x1="76.9" y1="30.0" x2="74.8" y2="29.0" />
            <line x1="75.0" y1="34.2" x2="71.7" y2="32.7" />
            <line x1="73.1" y1="38.5" x2="71.0" y2="37.5" />
            <line x1="71.2" y1="42.8" x2="67.9" y2="41.3" />
            <line x1="69.3" y1="47.0" x2="67.2" y2="46.0" />
            <line x1="67.4" y1="51.3" x2="64.1" y2="49.8" />
            <line x1="65.5" y1="55.6" x2="63.4" y2="54.6" />
            <line x1="63.6" y1="59.9" x2="60.3" y2="58.4" />
            <line x1="61.7" y1="64.1" x2="59.6" y2="63.1" />
            <line x1="59.8" y1="68.4" x2="56.5" y2="66.9" />
            <line x1="57.9" y1="72.7" x2="55.8" y2="71.7" />
            <line x1="56.0" y1="77.0" x2="52.7" y2="75.5" />
          </g>
        </mask>
      </defs>

      <rect width="100" height="100" fill="#FFFFFF" mask="url(#miqyas-ruler-cutout)" />

      {/* 5 dissolving white squares in bottom-left corner */}
      <rect x="16.5" y="64.5" width="6.2" height="6.2" fill="#FFFFFF" />
      <rect x="27" y="68" width="5.4" height="5.4" fill="#FFFFFF" />
      <rect x="25.5" y="78" width="4.2" height="4.2" fill="#FFFFFF" />
      <rect x="35" y="76.5" width="5" height="5" fill="#FFFFFF" />
      <rect x="18" y="82" width="3.2" height="3.2" fill="#FFFFFF" />
    </svg>
  );
};

/**
 * MIVRA split white-and-purple pixelated leaf emblem + wordmark for Settings footer.
 */
export const MivraEmblem: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="36"
    height="36"
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Left/Upper white leaf half + stem */}
    <path
      d="M50 8C34 11 21 20 18 33C17.2 36.2 17.8 39 19 41L14.5 46.5C13.6 47.6 13.8 49.2 14.9 50C16 50.8 17.6 50.5 18.4 49.4L49.5 9.2L50 8Z"
      fill="#FFFFFF"
    />
    {/* Right/Lower Royal Purple leaf half with pixelated dissolve edge */}
    <path
      d="M50.5 8.5L23.5 43.2C26.5 45.2 31 45.8 35.8 44.5C40.5 43.2 44.5 40.3 47 36.8L43.5 34.5L46 31.2L43.2 29L46.5 24.8L50 26.5C52.2 21.2 52.3 14.2 50.5 8.5Z"
      fill="#7C3AED"
    />
    {/* Dissolving purple pixel squares */}
    <rect x="46.5" y="29.5" width="4" height="4" fill="#8B5CF6" />
    <rect x="52" y="23" width="2.8" height="2.8" fill="#8B5CF6" />
    <rect x="53.5" y="29.5" width="2.6" height="2.6" fill="#8B5CF6" />
    <rect x="49.5" y="36" width="2.4" height="2.4" fill="#8B5CF6" />
  </svg>
);
