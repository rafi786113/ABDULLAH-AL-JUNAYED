/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface DynamicIdeaIconProps {
  className?: string;
  size?: number;
  glow?: boolean;
  animated?: boolean;
}

/**
 * DynamicIdeaIcon: Animated linguistic insight and idea engine icon.
 * Features a glowing central lightbulb with radiating rays and interlocking
 * dynamic orbital arrows based on the design in idea_89b7bf4c.png.
 */
export const DynamicIdeaIcon: React.FC<DynamicIdeaIconProps> = React.memo(({
  className = 'w-4 h-4',
  size,
  glow = true,
  animated = true,
}) => {
  const inlineStyle = size ? { width: size, height: size } : undefined;

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={inlineStyle}
    >
      {/* Subtle ambient highlight without expensive GPU blur */}
      {glow && (
        <span
          className="absolute inset-0 rounded-full bg-amber-400/20 pointer-events-none"
          style={animated ? { animation: 'thoughtStarTwinkle 2.8s ease-in-out infinite' } : undefined}
        />
      )}

      {/* Primary Vector SVG with animated orbital arrows */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 overflow-visible"
      >
        {/* Orbital Ring 1: Clockwise Dashed Orbit with Arrowhead */}
        <g
          className={animated ? 'origin-center' : ''}
          style={animated ? { animation: 'orbitClockwise 7s linear infinite' } : undefined}
        >
          {/* Elliptical dashed orbit path */}
          <ellipse
            cx="50"
            cy="50"
            rx="41"
            ry="24"
            transform="rotate(-28 50 50)"
            stroke="#38BDF8"
            strokeWidth="3.2"
            strokeDasharray="6 5"
            strokeLinecap="round"
            className="opacity-85"
          />
          {/* Arrowhead 1 on top-right of orbit */}
          <path
            d="M 85 30 L 92 38 L 82 41 Z"
            fill="#0284C7"
          />
          {/* Arrowhead 2 on bottom-left of orbit */}
          <path
            d="M 15 70 L 8 62 L 18 59 Z"
            fill="#0284C7"
          />
        </g>

        {/* Orbital Ring 2: Counter-Clockwise Interlocking Orbit with Arrowhead */}
        <g
          className={animated ? 'origin-center' : ''}
          style={animated ? { animation: 'orbitCounter 9s linear infinite' } : undefined}
        >
          {/* Elliptical dashed orbit path in reverse tilt */}
          <ellipse
            cx="50"
            cy="50"
            rx="41"
            ry="24"
            transform="rotate(34 50 50)"
            stroke="#F59E0B"
            strokeWidth="2.8"
            strokeDasharray="5 5"
            strokeLinecap="round"
            className="opacity-90"
          />
          {/* Arrowhead on top-left of reverse orbit */}
          <path
            d="M 15 30 L 22 22 L 25 32 Z"
            fill="#D97706"
          />
          {/* Arrowhead on bottom-right of reverse orbit */}
          <path
            d="M 85 70 L 78 78 L 75 68 Z"
            fill="#D97706"
          />
        </g>

        {/* Center Radiating Rays around Bulb */}
        <g
          stroke="#FBBF24"
          strokeWidth="3"
          strokeLinecap="round"
          className="opacity-95"
          style={animated ? { animation: 'thoughtStarTwinkle 2.2s ease-in-out infinite' } : undefined}
        >
          {/* Top ray */}
          <line x1="50" y1="21" x2="50" y2="14" />
          {/* Top-left ray */}
          <line x1="33" y1="28" x2="27" y2="22" />
          {/* Top-right ray */}
          <line x1="67" y1="28" x2="73" y2="22" />
          {/* Left ray */}
          <line x1="26" y1="44" x2="19" y2="44" />
          {/* Right ray */}
          <line x1="74" y1="44" x2="81" y2="44" />
        </g>

        {/* Central Lightbulb Core */}
        <g>
          {/* Outer bulb outline */}
          <path
            d="M 37 54 C 34 50 32 45 32 41 C 32 31.06 40.06 23 50 23 C 59.94 23 68 31.06 68 41 C 68 45 66 50 63 54 L 62 61 L 38 61 Z"
            fill="#FDE047"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Inner golden glow center */}
          <circle cx="50" cy="40" r="10" fill="#FBBF24" />
          {/* Bulb filament highlights */}
          <path
            d="M 44 38 Q 50 33 56 38"
            stroke="#B45309"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Bulb base collar & contacts (cyan/blue socket) */}
          <rect
            x="41"
            y="61"
            width="18"
            height="7"
            rx="2"
            fill="#0284C7"
            stroke="#0F172A"
            strokeWidth="2.5"
          />
          <rect
            x="44"
            y="68"
            width="12"
            height="4"
            rx="1.5"
            fill="#0369A1"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <rect
            x="47"
            y="72"
            width="6"
            height="3"
            rx="1"
            fill="#0F172A"
          />
        </g>
      </svg>
    </span>
  );
});
