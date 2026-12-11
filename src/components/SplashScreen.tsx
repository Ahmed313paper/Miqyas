import React, { useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

/**
 * Top-left edge ruler ticks ordered from bottom-left corner (17,50) toward top-right apex (84,14)
 */
const TOP_LEFT_TICKS = [
  { x1: 22.5, y1: 47.0, x2: 24.2, y2: 50.1 },
  { x1: 26.0, y1: 45.1, x2: 27.0, y2: 47.0 },
  { x1: 29.5, y1: 43.3, x2: 31.2, y2: 46.4 },
  { x1: 33.0, y1: 41.4, x2: 34.0, y2: 43.3 },
  { x1: 36.5, y1: 39.5, x2: 38.2, y2: 42.6 },
  { x1: 40.0, y1: 37.6, x2: 41.0, y2: 39.5 },
  { x1: 43.5, y1: 35.7, x2: 45.2, y2: 38.8 },
  { x1: 47.0, y1: 33.9, x2: 48.0, y2: 35.8 },
  { x1: 50.5, y1: 32.0, x2: 52.2, y2: 35.1 },
  { x1: 54.0, y1: 30.1, x2: 55.0, y2: 32.0 },
  { x1: 57.5, y1: 28.2, x2: 59.2, y2: 31.3 },
  { x1: 61.0, y1: 26.3, x2: 62.0, y2: 28.2 },
  { x1: 64.5, y1: 24.5, x2: 66.2, y2: 27.6 },
  { x1: 68.0, y1: 22.6, x2: 69.0, y2: 24.5 },
  { x1: 71.5, y1: 20.7, x2: 73.2, y2: 23.8 },
] as const;

/**
 * Right edge ruler ticks ordered from bottom corner (52,86) upward toward top-right apex (84,14)
 */
const RIGHT_EDGE_TICKS = [
  { x1: 56.0, y1: 77.0, x2: 52.7, y2: 75.5 },
  { x1: 57.9, y1: 72.7, x2: 55.8, y2: 71.7 },
  { x1: 59.8, y1: 68.4, x2: 56.5, y2: 66.9 },
  { x1: 61.7, y1: 64.1, x2: 59.6, y2: 63.1 },
  { x1: 63.6, y1: 59.9, x2: 60.3, y2: 58.4 },
  { x1: 65.5, y1: 55.6, x2: 63.4, y2: 54.6 },
  { x1: 67.4, y1: 51.3, x2: 64.1, y2: 49.8 },
  { x1: 69.3, y1: 47.0, x2: 67.2, y2: 46.0 },
  { x1: 71.2, y1: 42.8, x2: 67.9, y2: 41.3 },
  { x1: 73.1, y1: 38.5, x2: 71.0, y2: 37.5 },
  { x1: 75.0, y1: 34.2, x2: 71.7, y2: 32.7 },
  { x1: 76.9, y1: 30.0, x2: 74.8, y2: 29.0 },
  { x1: 78.8, y1: 25.7, x2: 75.5, y2: 24.2 },
] as const;

/**
 * Exact 5 dissolving white square pixels near bottom-left corner
 */
const MIRVA_PIXELS = [
  { x: 16.5, y: 64.5, size: 6.2, delay: '1.17s' },
  { x: 27.0, y: 68.0, size: 5.4, delay: '1.19s' },
  { x: 25.5, y: 78.0, size: 4.2, delay: '1.21s' },
  { x: 35.0, y: 76.5, size: 5.0, delay: '1.18s' },
  { x: 18.0, y: 82.0, size: 3.2, delay: '1.23s' },
] as const;

/**
 * Surgical 1.5s architectural SVG splash screen for مِقياس — Miqyas.
 * Pure inline SVG + hardware-accelerated CSS keyframes.
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [exiting, setExiting] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const exitAtMs = reducedMotion ? 120 : 1400;
    const doneAtMs = reducedMotion ? 280 : 1500;

    const exitTimer = window.setTimeout(() => setExiting(true), exitAtMs);
    const doneTimer = window.setTimeout(() => onCompleteRef.current(), doneAtMs);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  return (
    <div
      dir="ltr"
      data-testid="miqyas-splash"
      aria-hidden="true"
      className={`miqyas-splash-overlay fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#050507] pt-safe pb-safe px-safe select-none ${
        exiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Centered Miqyas Royal Purple (#7C3AED) Flat Architectural Icon Tile */}
      <div className="relative flex items-center justify-center">
        <svg
          width="148"
          height="148"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-36 w-36 sm:h-44 sm:w-44 overflow-visible rounded-[22%]"
        >
          <defs>
            <clipPath id="splash-tile-clip">
              <rect width="100" height="100" rx="22" />
            </clipPath>
          </defs>

          {/* Solid Flat Royal Purple Tile */}
          <rect width="100" height="100" rx="22" fill="#7C3AED" />

          {/* Stage 1 (0.00s - 0.35s): Architectural CAD Construction Hairline Guides */}
          <g
            className="miqyas-cad-group"
            stroke="#FFFFFF"
            strokeOpacity="0.22"
            strokeWidth="0.65"
          >
            {/* Top-left set-square axis extended */}
            <line
              x1="-12"
              y1="65.6"
              x2="112"
              y2="-1.1"
              pathLength={100}
              className="miqyas-cad-line"
            />
            {/* Right set-square axis extended */}
            <line
              x1="92"
              y1="-4"
              x2="44"
              y2="104"
              pathLength={100}
              className="miqyas-cad-line"
            />
            {/* Bottom-left base axis extended */}
            <line
              x1="1"
              y1="33.5"
              x2="68"
              y2="102.5"
              pathLength={100}
              className="miqyas-cad-line"
            />
            {/* Diagonal 45-deg centerline toward apex (84,14) */}
            <line
              x1="14"
              y1="84"
              x2="94"
              y2="4"
              strokeOpacity="0.16"
              strokeDasharray="2 2"
              pathLength={100}
              className="miqyas-cad-line"
            />
            {/* Subtle corner registration crosshairs */}
            <path d="M5 10 H15 M10 5 V15" pathLength={100} className="miqyas-cad-line" />
            <path d="M85 10 H95 M90 5 V15" pathLength={100} className="miqyas-cad-line" />
            <path d="M5 90 H15 M10 85 V95" pathLength={100} className="miqyas-cad-line" />
            <path d="M85 90 H95 M90 85 V95" pathLength={100} className="miqyas-cad-line" />
          </g>

          {/* Stage 2a (0.35s - 0.65s): Crisp Vector Outline Snap */}
          <g fill="none" stroke="#FFFFFF" strokeWidth="1.25" strokeLinejoin="miter">
            <polygon
              points="84,14 17,50 52,86"
              pathLength={100}
              className="miqyas-outline-path"
            />
            <polygon
              points="64,36 37,51 50,65"
              pathLength={100}
              className="miqyas-outline-path"
            />
          </g>

          {/* Stage 2b (0.51s - 0.85s): Solid Pure White Set-Square Body with Inner Cutout */}
          <path
            d="M84 14 L17 50 L52 86 Z M64 36 L37 51 L50 65 Z"
            fill="#FFFFFF"
            fillRule="evenodd"
            className="miqyas-body-fill"
          />

          {/* Stage 3 (0.85s - 1.15s): Sequential Negative-Space Ruler Ticks Toward Apex */}
          <g stroke="#7C3AED" strokeWidth="1.35" strokeLinecap="butt">
            {TOP_LEFT_TICKS.map((tick, idx) => (
              <line
                key={`tl-${idx}`}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                pathLength={10}
                className="miqyas-ruler-tick"
                style={{
                  animationDelay: `${(0.85 + (idx / (TOP_LEFT_TICKS.length - 1)) * 0.18).toFixed(3)}s`,
                }}
              />
            ))}
            {RIGHT_EDGE_TICKS.map((tick, idx) => (
              <line
                key={`re-${idx}`}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                pathLength={10}
                className="miqyas-ruler-tick"
                style={{
                  animationDelay: `${(0.85 + (idx / (RIGHT_EDGE_TICKS.length - 1)) * 0.18).toFixed(3)}s`,
                }}
              />
            ))}
          </g>

          {/* Stage 3 Sweep Highlight: Diagonal Laser Calibration Axis clipped to tile */}
          <g clipPath="url(#splash-tile-clip)">
            <line
              x1="28"
              y1="30"
              x2="72"
              y2="74"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="0.7"
              className="miqyas-calib-beam"
            />
          </g>

          {/* Stage 4a (1.15s - 1.33s): Two Rectangular Base Edge Notches */}
          <g fill="#7C3AED">
            <polygon points="31,64 36,59 39,62 34,67" className="miqyas-notch" />
            <polygon points="40,73 45,68 48,71 43,76" className="miqyas-notch" />
          </g>

          {/* Stage 4b (1.17s - 1.40s): 5 MIRVA White Pixel Squares Detach & Lock */}
          <g fill="#FFFFFF">
            {MIRVA_PIXELS.map((px, idx) => (
              <rect
                key={`px-${idx}`}
                x={px.x}
                y={px.y}
                width={px.size}
                height={px.size}
                className="miqyas-pixel"
                style={{ animationDelay: px.delay }}
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
};
