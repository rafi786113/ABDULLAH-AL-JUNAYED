/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, CloudSun } from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';
import { AppFeatureMode } from './NavigationDrawer';

export type BottomNavTab = 'home' | 'salat' | 'compass' | 'weather' | 'contact';

interface BottomNavBarProps {
  activeMode: AppFeatureMode;
  onSelectFeature: (mode: AppFeatureMode) => void;
  language: ExplanationLanguage;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = React.memo(({
  activeMode,
  onSelectFeature,
  language,
}) => {
  const isEn = language === 'en';
  const isAr = language === 'ar';

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#FFFEFA] border-t border-[#EAE2CF] shadow-[0_-1px_3px_rgba(24,36,32,0.05)] transform-gpu"
    >
      <div className="max-w-lg mx-auto px-2 h-16 flex items-center justify-between relative">
        {/* Button 1: Home Hub */}
        <button
          type="button"
          onClick={() => onSelectFeature('home')}
          className={`flex-1 flex flex-col items-center justify-center py-1 group cursor-pointer transition-colors active:scale-95 ${
            activeMode === 'home'
              ? 'text-[#0F3D34]'
              : 'text-[#6A7670] hover:text-[#182420]'
          }`}
          title={isEn ? 'Home' : isAr ? 'الرئيسية' : 'হোম'}
        >
          <Home
            className={`w-5 h-5 transition-colors ${
              activeMode === 'home' ? 'text-[#0F3D34] fill-[#0F3D34]/15' : 'text-[#6A7670] group-hover:text-[#182420]'
            }`}
          />
          <span
            className={`text-[10px] tracking-tight mt-1 ${
              activeMode === 'home' ? 'text-[#0F3D34] font-bold' : 'text-[#5C6862] font-medium'
            }`}
          >
            {isEn ? 'Home' : isAr ? 'الرئيسية' : 'হোম'}
          </span>
        </button>

        {/* Button 2: Salat (Pray - Mosque Dome) */}
        <button
          type="button"
          onClick={() => onSelectFeature('salat')}
          className={`flex-1 flex flex-col items-center justify-center py-1 group cursor-pointer transition-colors active:scale-95 ${
            activeMode === 'salat'
              ? 'text-[#0F3D34]'
              : 'text-[#6A7670] hover:text-[#182420]'
          }`}
          title={isEn ? 'Salat Prayer Times' : isAr ? 'مواقيت الصلاة' : 'সালাতের সময়সূচি'}
        >
          <svg
            className={`w-5 h-5 transition-colors ${
              activeMode === 'salat' ? 'text-[#0F3D34]' : 'text-[#6A7670] group-hover:text-[#182420]'
            }`}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2.5a1 1 0 0 1 .7.3l.3.3a1.5 1.5 0 0 1-1.3 2.3 1.5 1.5 0 0 1-1.2-.6 1 1 0 0 1 .2-1.4A2 2 0 0 0 12 2.5zM12 6c-3.5 0-6 3.2-6 8v1h12v-1c0-4.8-2.5-8-6-8zm-8 10v4a1 1 0 0 0 1 1h5v-3a2 2 0 1 1 4 0v3h5a1 1 0 0 0 1-1v-4H4z" />
          </svg>
          <span
            className={`text-[10px] tracking-tight mt-1 ${
              activeMode === 'salat' ? 'text-[#0F3D34] font-bold' : 'text-[#5C6862] font-medium'
            }`}
          >
            {isEn ? 'Pray' : isAr ? 'الصلاة' : 'সালাত'}
          </span>
        </button>

        {/* Button 3 (CENTER): App Logo + Qibla Compass */}
        <div className="relative -top-3.5 flex flex-col items-center justify-center px-2">
          <button
            type="button"
            onClick={() => onSelectFeature('compass')}
            className={`w-13 h-13 rounded-full p-0.5 bg-gradient-to-tr from-[#0F3D34] via-[#C48B28] to-[#0F3D34] shadow-sm flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
              activeMode === 'compass'
                ? 'ring-2 ring-[#0F3D34] ring-offset-2 ring-offset-[#FFFEFA]'
                : ''
            }`}
            title={isEn ? 'Qibla Compass' : isAr ? 'بوصلة القبلة' : 'কিবলা কম্পাস'}
            aria-label="Qibla Compass"
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-[#311D2B] flex items-center justify-center">
              <img
                src="/assets/tiles/noor-logo-sm.png"
                alt="Noor Compass"
                decoding="async"
                className="w-full h-full object-cover rounded-full select-none"
              />
            </div>
          </button>
          <span
            className={`text-[10px] tracking-tight mt-0.5 ${
              activeMode === 'compass' ? 'text-[#0F3D34] font-bold' : 'text-[#5C6862] font-semibold'
            }`}
          >
            {isEn ? 'Compass' : isAr ? 'القبلة' : 'কিবলা'}
          </span>
        </div>

        {/* Button 4: Weather */}
        <button
          type="button"
          onClick={() => onSelectFeature('weather')}
          className={`flex-1 flex flex-col items-center justify-center py-1 group cursor-pointer transition-colors active:scale-95 ${
            activeMode === 'weather'
              ? 'text-[#0F3D34]'
              : 'text-[#6A7670] hover:text-[#182420]'
          }`}
          title={isEn ? 'Live Weather' : isAr ? 'الطقس الحالي' : 'আবহাওয়া'}
        >
          <CloudSun
            className={`w-5 h-5 transition-colors ${
              activeMode === 'weather' ? 'text-[#0F3D34]' : 'text-[#6A7670] group-hover:text-[#182420]'
            }`}
          />
          <span
            className={`text-[10px] tracking-tight mt-1 ${
              activeMode === 'weather' ? 'text-[#0F3D34] font-bold' : 'text-[#5C6862] font-medium'
            }`}
          >
            {isEn ? 'Weather' : isAr ? 'الطقس' : 'আবহাওয়া'}
          </span>
        </button>

        {/* Button 5: Advice & Contact */}
        <button
          type="button"
          onClick={() => onSelectFeature('contact')}
          className={`flex-1 flex flex-col items-center justify-center py-1 group cursor-pointer transition-colors active:scale-95 ${
            activeMode === 'contact'
              ? 'text-[#0F3D34]'
              : 'text-[#6A7670] hover:text-[#182420]'
          }`}
          title={isEn ? 'Advices & Contact Us' : isAr ? 'نصائح وتواصل' : 'পরামর্শ ও মতামত'}
        >
          <img
            src="/assets/aistudio/download_27a5cab2.png"
            alt=""
            aria-hidden="true"
            className={`w-5 h-5 object-contain select-none pointer-events-none transition-opacity ${
              activeMode === 'contact' ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'
            }`}
          />
          <span
            className={`text-[10px] tracking-tight mt-1 ${
              activeMode === 'contact' ? 'text-[#0F3D34] font-bold' : 'text-[#5C6862] font-medium'
            }`}
          >
            {isEn ? 'Advice' : isAr ? 'نصائح' : 'পরামর্শ'}
          </span>
        </button>
      </div>
    </nav>
  );
});
