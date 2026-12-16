/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface DynamicThoughtRocketIconProps {
  className?: string;
  size?: number;
  animated?: boolean;
}

/**
 * DynamicThoughtRocketIcon: Thought-cloud & launching rocket icon.
 * Built with pure vector paths & fillRule="evenodd" cutouts (zero SVG <mask> or <clipPath>
 * offscreen buffers) so it stays crisp on any light/dark surface at zero GPU compositing cost.
 */
export const DynamicThoughtRocketIcon: React.FC<DynamicThoughtRocketIconProps> = React.memo(({
  className = 'w-6 h-6',
  size,
  animated = true,
}) => {
  const inlineStyle = size ? { width: size, height: size } : undefined;

  // Outer scalloped cloud outline open around the launching rocket gap at top-right (x:68..89, y:24..38)
  const openCloudOutlinePath =
    'M 90 36 C 93 38 94 41 94 43 C 105 47 107 62 97 70 C 97 80 87 87 76 85 C 69 91 55 90 49 84 C 39 87 28 82 28 73 C 16 73 10 61 17 51 C 17 40 28 33 38 37 C 43 24 58 22 67 28';

  // Inner scalloped contour scaled inside the cloud, open around the rocket launch channel
  const innerContourPath =
    'M 88 43 C 97 47 99 60 91 67 C 91 75 83 81 74 79 C 68 85 56 84 51 79 C 42 81 33 77 33 70 C 23 70 18 60 24 52 C 24 43 33 37 41 40 C 46 30 58 28 65 33';

  // Inner billowing cloud belly with star cutouts punched cleanly via evenodd (works on any bg color)
  const innerSeaWithStarsPath =
    'M 23 59 Q 32 49 41 53 Q 50 43 60 49 Q 70 42 79 50 Q 90 51 94 63 C 93 74 84 80 74 79 C 68 85 56 84 51 79 C 42 81 33 77 33 70 C 26 70 21 65 23 59 Z ' +
    'M 39 63 A 2.3 2.3 0 1 0 39 67.6 A 2.3 2.3 0 1 0 39 63 Z ' +
    'M 51 53 A 3.6 3.6 0 1 0 51 60.2 A 3.6 3.6 0 1 0 51 53 Z ' +
    'M 59 66 A 1.7 1.7 0 1 0 59 69.4 A 1.7 1.7 0 1 0 59 66 Z ' +
    'M 67 61 A 2.6 2.6 0 1 0 67 66.2 A 2.6 2.6 0 1 0 67 61 Z ' +
    'M 64 71 A 1.2 1.2 0 1 0 64 73.4 A 1.2 1.2 0 1 0 64 71 Z ' +
    'M 78 65 A 2.3 2.3 0 1 0 78 69.6 A 2.3 2.3 0 1 0 78 65 Z';

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={inlineStyle}
    >
      <svg
        viewBox="0 0 120 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        {/* Breathing Cloud Body */}
        <g
          style={
            animated
              ? {
                  transformOrigin: '58px 56px',
                  animation: 'thoughtCloudBreathe 3.8s ease-in-out infinite',
                }
              : undefined
          }
        >
          {/* Outer thick cloud outline (naturally split around rocket) */}
          <path
            d={openCloudOutlinePath}
            stroke="currentColor"
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* Curved thought/speech tail at bottom-right */}
          <path
            d="M 80 83 Q 85 93 79 98 Q 89 94 87 82 Z"
            fill="currentColor"
          />

          {/* Inner billowing dark cloud belly with pure evenodd star cutouts */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d={innerSeaWithStarsPath}
            fill="currentColor"
          />

          {/* Subtle inner outline contour */}
          <path
            d={innerContourPath}
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* Twinkling floating cosmic dots in upper sky inside the cloud */}
          <circle
            cx="62"
            cy="38"
            r="3.0"
            fill="currentColor"
            style={animated ? { animation: 'thoughtStarTwinkle 2.6s ease-in-out infinite' } : undefined}
          />
          <circle
            cx="77"
            cy="45"
            r="1.4"
            fill="currentColor"
            style={animated ? { animation: 'thoughtStarTwinkle 2.1s ease-in-out 0.6s infinite' } : undefined}
          />
          <circle
            cx="82"
            cy="44"
            r="1.7"
            fill="currentColor"
            style={animated ? { animation: 'thoughtStarTwinkle 2.9s ease-in-out 1.1s infinite' } : undefined}
          />
        </g>

        {/* Launching Rocket (tilted 18° up-right with smooth floating ascent & pulsing exhaust thrust) */}
        <g
          transform={animated ? undefined : 'translate(76, 26) rotate(18)'}
          style={
            animated
              ? { animation: 'thoughtRocketFloat 2.4s ease-in-out infinite' }
              : undefined
          }
          data-animated={animated ? 'true' : 'false'}
        >
          {/* Exhaust Thrust Trail */}
          <path
            d="M -2.2 8 L 0 21 L 2.2 8 Z"
            fill="currentColor"
            style={
              animated
                ? {
                    transformOrigin: '0px 8px',
                    animation: 'thoughtRocketThrust 0.68s ease-in-out infinite',
                  }
                : undefined
            }
          />
          {/* Rocket Left & Right Fins */}
          <path d="M -5.5 1 L -10.5 8.5 L -4.8 7.2 Z" fill="currentColor" />
          <path d="M 5.5 1 L 10.5 8.5 L 4.8 7.2 Z" fill="currentColor" />
          {/* Rocket Fuselage with Circular Porthole Cutout (even-odd) */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M 0 -17 C 5.2 -10.5 6.8 -2.5 5.4 7.5 L -5.4 7.5 C -6.8 -2.5 -5.2 -10.5 0 -17 Z M 0 -7.2 A 3 3 0 1 0 0 -1.2 A 3 3 0 1 0 0 -7.2 Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </span>
  );
});
