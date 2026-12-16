/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ExplanationLanguage } from '../types/grammar';

interface AppLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showSubtitle?: boolean;
  language?: ExplanationLanguage;
  className?: string;
  onClick?: () => void;
}

/**
 * Custom Circular Emblem Logo for "نُور (knowledge)"
 * Uses the user's uploaded circular logo featuring:
 * - Deep plum background with celestial stars
 * - Elegant Arabic calligraphy "نور" with stylized loop and dots
 * - "knowledge" subtitle in refined typography
 */
export const AppLogoIcon: React.FC<{
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
}> = React.memo(({ size = 'md', className = '' }) => {
  const dimension =
    size === 'xs'
      ? 28
      : size === 'sm'
      ? 36
      : size === 'lg'
      ? 56
      : size === 'xl'
      ? 80
      : size === '2xl'
      ? 112
      : 44;

  const logoSrc =
    size === 'xs' || size === 'sm' || size === 'md'
      ? '/assets/tiles/noor-logo-sm.png'
      : '/assets/noor-logo-clean.png';

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 ${className}`}
      style={{ width: dimension, height: dimension }}
    >
      {/* Subtle warm champagne glow (zero GPU blur filter cost in sticky header) */}
      <div
        className="absolute inset-0 rounded-full transform scale-125 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(232,201,126,0.45) 0%, rgba(250,243,227,0.3) 52%, transparent 74%)',
        }}
      />

      {/* Circular Emblem Container */}
      <div className="relative w-full h-full rounded-full overflow-hidden border border-[#D4A243]/55 shadow-sm bg-[#311D2B] flex items-center justify-center">
        <img
          src={logoSrc}
          alt="نور Knowledge Logo"
          className="w-full h-full object-cover rounded-full select-none"
          loading="eager"
          decoding="async"
        />
      </div>
    </div>
  );
});

export const AppLogo: React.FC<AppLogoProps> = React.memo(({
  size = 'md',
  className = '',
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center select-none cursor-pointer focus:outline-none transition-transform hover:scale-105 active:scale-95 ${className}`}
      title="نور - Click to view Intro"
      aria-label="نور Logo"
    >
      <AppLogoIcon size={size} />
    </button>
  );
});

