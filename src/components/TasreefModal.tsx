/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Table, Volume2 } from 'lucide-react';
import { speakArabic } from '../utils/speech';

interface TasreefModalProps {
  isOpen: boolean;
  onClose: () => void;
  rootWord: string;
  conjugations?: {
    past: string;
    present: string;
    imperative: string;
    passivePast: string;
    passivePresent: string;
    activeParticiple: string;
    passiveParticiple: string;
    masdar: string;
  };
}

export const TasreefModal: React.FC<TasreefModalProps> = ({
  isOpen,
  onClose,
  rootWord,
  conjugations,
}) => {
  if (!isOpen || !conjugations) return null;

  const items = [
    { label: 'الماضي المعلوم (Past Active)', value: conjugations.past, color: 'text-[#0F3D34]' },
    { label: 'المضارع المعلوم (Present Active)', value: conjugations.present, color: 'text-[#1E4E79]' },
    { label: 'الأمر (Imperative)', value: conjugations.imperative, color: 'text-[#8C5D0F]' },
    { label: 'المصدر الصريح (Masdar)', value: conjugations.masdar, color: 'text-[#5B358C]' },
    { label: 'الماضي المجهول (Passive Past)', value: conjugations.passivePast, color: 'text-[#9F2433]' },
    { label: 'المضارع المجهول (Passive Present)', value: conjugations.passivePresent, color: 'text-[#9C4A1A]' },
    { label: 'اسم الفاعل (Active Participle)', value: conjugations.activeParticiple, color: 'text-[#0F5E54]' },
    { label: 'اسم المفعول (Passive Participle)', value: conjugations.passiveParticiple, color: 'text-[#35408C]' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#14241F]/55 flex items-center justify-center p-4">
      <div
        className="w-full max-w-2xl bg-[#FCFBF4] border border-[#E6DAC0] rounded-2xl shadow-2xl overflow-hidden text-right"
        dir="rtl"
      >
        <div className="p-4 sm:p-5 border-b border-[#E6DAC0] flex items-center justify-between bg-[#FAF3E3]">
          <div className="flex items-center gap-2 text-[#0F3D34] font-bold">
            <Table className="w-5 h-5" />
            <span>جدول التصريف الصغير (التصريف النمطي الأساسي)</span>
            <span className="text-[#5B6862] font-normal text-xs mr-2">«{rootWord}»</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5B6862] hover:text-[#14241F] hover:bg-[#F0E6CE] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[75vh] overflow-y-auto">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] hover:border-[#DFC075] transition-colors flex items-center justify-between"
            >
              <div>
                <span className="text-xs text-[#5B6862] block mb-1">{item.label}</span>
                <span className={`font-amiri text-2xl font-bold ${item.color}`}>
                  {item.value || '—'}
                </span>
              </div>
              {item.value && (
                <button
                  type="button"
                  onClick={() => speakArabic(item.value)}
                  className="p-2 rounded-lg bg-[#FFFDF8] hover:bg-[#F0E6CE] border border-[#E6DAC0] text-[#14241F] transition-colors cursor-pointer"
                  title="استمع"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="p-4 bg-[#FAF3E3] border-t border-[#E6DAC0] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
