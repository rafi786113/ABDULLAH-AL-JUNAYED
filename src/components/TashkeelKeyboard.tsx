/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface TashkeelKeyboardProps {
  onInsertChar: (char: string) => void;
  onClear: () => void;
}

const HARAKAT = [
  { label: 'فَتْحَة', char: '\u064E', display: 'ـَ' },
  { label: 'ضَمَّة', char: '\u064F', display: 'ـُ' },
  { label: 'كَسْرَة', char: '\u0650', display: 'ـِ' },
  { label: 'سُكُون', char: '\u0652', display: 'ـْ' },
  { label: 'شَدَّة', char: '\u0651', display: 'ـّ' },
  { label: 'تَنْوِين فَتْح', char: '\u064B', display: 'ـً' },
  { label: 'تَنْوِين ضَمّ', char: '\u064C', display: 'ـٌ' },
  { label: 'تَنْوِين كَسْر', char: '\u064D', display: 'ـٍ' },
  { label: 'أَلِف خَنْجَرِيَّة', char: '\u0670', display: 'ـٰ' },
  { label: 'شَدَّة وفَتْحَة', char: '\u0651\u064E', display: 'ـَّ' },
  { label: 'شَدَّة وضَمَّة', char: '\u0651\u064F', display: 'ـُّ' },
  { label: 'شَدَّة وكَسْرَة', char: '\u0651\u0650', display: 'ـِّ' },
  { label: 'هَمْزَة وَصْل', char: 'ٱ', display: 'ٱ' },
  { label: 'مَدَّة', char: '\u0653', display: 'ـٓ' },
] as const;

export const TashkeelKeyboard: React.FC<TashkeelKeyboardProps> = React.memo(({ onInsertChar, onClear }) => {
  return (
    <div className="bg-[#FFFDF8] border border-[#E6DAC0] rounded-xl p-3 select-none [contain:layout_style]">
      <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-[#E6DAC0] text-xs">
        <span className="text-[#0F3D34] font-semibold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#B47D1E]"></span>
          لوحة التشكيل السريع (Tashkeel Toolbar)
        </span>
        <button
          type="button"
          onClick={onClear}
          className="text-[#5B6862] hover:text-[#9F2433] text-xs transition-colors px-2 py-0.5 rounded hover:bg-[#FCECEE] cursor-pointer"
        >
          مسح النص
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 items-center justify-start">
        {HARAKAT.map((item, idx) => (
          <button
            key={idx}
            type="button"
            title={item.label}
            onClick={() => onInsertChar(item.char)}
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg bg-[#FAF3E3] hover:bg-[#F7E5B4] hover:border-[#DFC075] border border-[#E6DAC0] text-[#14241F] font-amiri text-xl transition-colors active:scale-95 cursor-pointer"
          >
            <span>{item.display}</span>
          </button>
        ))}
      </div>
    </div>
  );
});
