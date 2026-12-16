/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QURAN_SURAHS, SurahMeta } from './quranSurahList';

export const HAFEZI_QURAN_PDF_URL = '/assets/aistudio/Imdadia-Hafezi-Quran_6131a461.pdf';
export const HAFEZI_TOTAL_PAGES = 614;

export interface HafeziParaEntry {
  para: number;
  nameArabic: string;
  nameEnglish: string;
  nameBangla: string;
  startPage: number;
  endPage: number;
}

export interface HafeziSurahIndexEntry extends SurahMeta {
  startPage: number;
  para: number;
}

export interface HafeziLastRead {
  page: number;
  para: number;
  surahNumber: number;
  timestamp: number;
}

export interface HafeziBookmark {
  page: number;
  para: number;
  surahNumber: number;
  surahNameEnglish: string;
  surahNameBangla: string;
  surahNameArabic: string;
  timestamp: number;
}

export const HAFEZI_PARAS: HafeziParaEntry[] = [
  { para: 1, nameArabic: 'آلم', nameEnglish: 'Alif-Lam-Meem', nameBangla: 'আলিফ-লাম-মীম', startPage: 2, endPage: 22 },
  { para: 2, nameArabic: 'سَيَقُولُ', nameEnglish: 'Sayaqool', nameBangla: 'সায়াক্বূলু', startPage: 23, endPage: 42 },
  { para: 3, nameArabic: 'تِلْكَ الرُّسُلُ', nameEnglish: 'Tilkar-Rusul', nameBangla: 'তিলকার-রুসুলু', startPage: 43, endPage: 62 },
  { para: 4, nameArabic: 'لَنْ تَنَالُوا', nameEnglish: 'Lan Tanalu', nameBangla: 'লান তানালু', startPage: 63, endPage: 82 },
  { para: 5, nameArabic: 'وَالْمُحْصَنَاتُ', nameEnglish: 'Wal-Muhsanat', nameBangla: 'ওয়াল-মুহসানাতু', startPage: 83, endPage: 102 },
  { para: 6, nameArabic: 'لَا يُحِبُّ اللَّهُ', nameEnglish: 'La Yuhibbullah', nameBangla: 'লা ইউহিব্বুল্লাহু', startPage: 103, endPage: 122 },
  { para: 7, nameArabic: 'وَإِذَا سَمِعُوا', nameEnglish: 'Wa Iza Samiu', nameBangla: 'ওয়া ইযা সামিঊ', startPage: 123, endPage: 142 },
  { para: 8, nameArabic: 'وَلَوْ أَنَّنَا', nameEnglish: 'Wa Lau Annana', nameBangla: 'ওয়া লাউ আন্নানা', startPage: 143, endPage: 162 },
  { para: 9, nameArabic: 'قَالَ الْمَلَأُ', nameEnglish: 'Qalal-Mala’u', nameBangla: 'ক্বালাল মালাউ', startPage: 163, endPage: 182 },
  { para: 10, nameArabic: 'وَاعْلَمُوا', nameEnglish: 'Wa‘lamu', nameBangla: 'ওয়া‘লামূ', startPage: 183, endPage: 202 },
  { para: 11, nameArabic: 'يَعْتَذِرُونَ', nameEnglish: 'Ya‘tazirun', nameBangla: 'ইয়া‘তাযিরূনা', startPage: 203, endPage: 222 },
  { para: 12, nameArabic: 'وَمَا مِنْ دَابَّةٍ', nameEnglish: 'Wa Ma Min Dabbah', nameBangla: 'ওয়া মা মিন দাব্বাতিন', startPage: 223, endPage: 242 },
  { para: 13, nameArabic: 'وَمَا أُبَرِّئُ', nameEnglish: 'Wa Ma Ubarri’u', nameBangla: 'ওয়া মা উবাররিউ', startPage: 243, endPage: 262 },
  { para: 14, nameArabic: 'رُبَمَا', nameEnglish: 'Rubama', nameBangla: 'রুবামা', startPage: 263, endPage: 282 },
  { para: 15, nameArabic: 'سُبْحَانَ الَّذِي', nameEnglish: 'Subhanallazi', nameBangla: 'সুবহানাল্লাযী', startPage: 283, endPage: 302 },
  { para: 16, nameArabic: 'قَالَ أَلَمْ', nameEnglish: 'Qala Alam', nameBangla: 'ক্বালা আলাম', startPage: 303, endPage: 322 },
  { para: 17, nameArabic: 'اقْتَرَبَ لِلنَّاسِ', nameEnglish: 'Iqtaraba', nameBangla: 'ইক্বতারাবা', startPage: 323, endPage: 342 },
  { para: 18, nameArabic: 'قَدْ أَفْلَحَ', nameEnglish: 'Qad Aflaha', nameBangla: 'ক্বাদ আফলাহা', startPage: 343, endPage: 362 },
  { para: 19, nameArabic: 'وَقَالَ الَّذِينَ', nameEnglish: 'Wa Qalallazina', nameBangla: 'ওয়া ক্বালাল্লাযীনা', startPage: 363, endPage: 382 },
  { para: 20, nameArabic: 'أَمَّنْ خَلَقَ', nameEnglish: 'Amman Khalaqa', nameBangla: 'আম্মান খালাক্বা', startPage: 383, endPage: 402 },
  { para: 21, nameArabic: 'اتْلُ مَا أُوحِيَ', nameEnglish: 'Utlu Ma Uhiya', nameBangla: 'উতলু মা ঊহিয়া', startPage: 403, endPage: 422 },
  { para: 22, nameArabic: 'وَمَنْ يَقْنُتْ', nameEnglish: 'Wa Man Yaqnut', nameBangla: 'ওয়া মান ইয়াক্বনুত', startPage: 423, endPage: 442 },
  { para: 23, nameArabic: 'وَمَا لِيَ', nameEnglish: 'Wa Mali', nameBangla: 'ওয়া মালিয়া', startPage: 443, endPage: 462 },
  { para: 24, nameArabic: 'فَمَنْ أَظْلَمُ', nameEnglish: 'Faman Azlamu', nameBangla: 'ফামান আযলামু', startPage: 463, endPage: 482 },
  { para: 25, nameArabic: 'إِلَيْهِ يُرَدُّ', nameEnglish: 'Ilaihi Yuraddu', nameBangla: 'ইলাইহি ইউরাদ্দু', startPage: 483, endPage: 502 },
  { para: 26, nameArabic: 'حم', nameEnglish: 'Ha-Meem', nameBangla: 'হা-মীম', startPage: 503, endPage: 522 },
  { para: 27, nameArabic: 'قَالَ فَمَا خَطْبُكُمْ', nameEnglish: 'Qala Fama Khatbukum', nameBangla: 'ক্বালা ফামা খাতবুকুম', startPage: 523, endPage: 542 },
  { para: 28, nameArabic: 'قَدْ سَمِعَ اللَّهُ', nameEnglish: 'Qad Sami‘allah', nameBangla: 'ক্বাদ সামি‘আল্লাহু', startPage: 543, endPage: 562 },
  { para: 29, nameArabic: 'تَبَارَكَ الَّذِي', nameEnglish: 'Tabarakallazi', nameBangla: 'তাবারাকাল্লাযী', startPage: 563, endPage: 586 },
  { para: 30, nameArabic: 'عَمَّ يَتَسَاءَلُونَ', nameEnglish: 'Amma Yatasa’alun', nameBangla: 'আম্মা ইয়াতাসাআলূন', startPage: 587, endPage: 611 },
];

// Exact 1-indexed PDF page where each of the 114 Surahs starts in the 15-line Imdadia Hafezi Quran
const SURAH_START_PAGES: Record<number, number> = {
  1: 2, 2: 3, 3: 51, 4: 78, 5: 107, 6: 129, 7: 152, 8: 178, 9: 188, 10: 209,
  11: 222, 12: 236, 13: 250, 14: 256, 15: 262, 16: 268, 17: 283, 18: 294, 19: 306, 20: 313,
  21: 323, 22: 332, 23: 343, 24: 351, 25: 360, 26: 367, 27: 377, 28: 386, 29: 397, 30: 405,
  31: 412, 32: 416, 33: 419, 34: 429, 35: 435, 36: 441, 37: 446, 38: 453, 39: 459, 40: 468,
  41: 478, 42: 484, 43: 490, 44: 496, 45: 499, 46: 503, 47: 507, 48: 512, 49: 516, 50: 519,
  51: 521, 52: 524, 53: 527, 54: 529, 55: 532, 56: 535, 57: 538, 58: 543, 59: 546, 60: 550,
  61: 552, 62: 554, 63: 555, 64: 557, 65: 559, 66: 561, 67: 563, 68: 565, 69: 568, 70: 570,
  71: 572, 72: 574, 73: 577, 74: 579, 75: 581, 76: 583, 77: 585, 78: 587, 79: 588, 80: 590,
  81: 591, 82: 592, 83: 593, 84: 595, 85: 596, 86: 597, 87: 598, 88: 598, 89: 599, 90: 601,
  91: 601, 92: 602, 93: 603, 94: 603, 95: 604, 96: 604, 97: 605, 98: 605, 99: 606, 100: 606,
  101: 607, 102: 607, 103: 608, 104: 608, 105: 608, 106: 609, 107: 609, 108: 609, 109: 609, 110: 610,
  111: 610, 112: 610, 113: 611, 114: 611,
};

export function getHafeziParaForPage(page: number): HafeziParaEntry {
  if (page <= 2) return HAFEZI_PARAS[0];
  if (page >= 611) return HAFEZI_PARAS[HAFEZI_PARAS.length - 1];
  for (let i = HAFEZI_PARAS.length - 1; i >= 0; i--) {
    if (page >= HAFEZI_PARAS[i].startPage) {
      return HAFEZI_PARAS[i];
    }
  }
  return HAFEZI_PARAS[0];
}

export const HAFEZI_SURAH_INDEX: HafeziSurahIndexEntry[] = QURAN_SURAHS.map((surah) => {
  const startPage = SURAH_START_PAGES[surah.number] || 2;
  const para = getHafeziParaForPage(startPage).para;
  return {
    ...surah,
    startPage,
    para,
  };
});

export function getHafeziSurahsForPage(page: number): HafeziSurahIndexEntry[] {
  if (page < 2 || page > 611) return [];
  const exact = HAFEZI_SURAH_INDEX.filter((s) => s.startPage === page);
  if (exact.length > 0) return exact;
  for (let i = HAFEZI_SURAH_INDEX.length - 1; i >= 0; i--) {
    if (HAFEZI_SURAH_INDEX[i].startPage <= page) {
      return [HAFEZI_SURAH_INDEX[i]];
    }
  }
  return [HAFEZI_SURAH_INDEX[0]];
}

export function getPrimaryHafeziSurahForPage(page: number): HafeziSurahIndexEntry {
  const list = getHafeziSurahsForPage(page);
  return list[0] || HAFEZI_SURAH_INDEX[0];
}

const HAFEZI_LAST_READ_KEY = 'noor_hafezi_last_read_v1';
const HAFEZI_BOOKMARKS_KEY = 'noor_hafezi_bookmarks_v1';
const HAFEZI_THEME_KEY = 'noor_hafezi_paper_theme_v1';

export type HafeziPaperTheme = 'classic' | 'sepia' | 'night';

export function getHafeziLastRead(): HafeziLastRead | null {
  try {
    const raw = localStorage.getItem(HAFEZI_LAST_READ_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.page === 'number' && parsed.page >= 1 && parsed.page <= HAFEZI_TOTAL_PAGES) {
      return parsed as HafeziLastRead;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveHafeziLastRead(page: number): HafeziLastRead {
  const clamped = Math.max(1, Math.min(HAFEZI_TOTAL_PAGES, Math.round(page)));
  const para = getHafeziParaForPage(clamped).para;
  const surah = getPrimaryHafeziSurahForPage(clamped);
  const record: HafeziLastRead = {
    page: clamped,
    para,
    surahNumber: surah.number,
    timestamp: Date.now(),
  };
  try {
    localStorage.setItem(HAFEZI_LAST_READ_KEY, JSON.stringify(record));
  } catch {
    // ignore storage errors
  }
  return record;
}

export function getHafeziBookmarks(): HafeziBookmark[] {
  try {
    const raw = localStorage.getItem(HAFEZI_BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HafeziBookmark[]) : [];
  } catch {
    return [];
  }
}

export function saveHafeziBookmarks(items: HafeziBookmark[]): void {
  try {
    localStorage.setItem(HAFEZI_BOOKMARKS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function toggleHafeziPageBookmark(page: number): { bookmarks: HafeziBookmark[]; added: boolean } {
  const current = getHafeziBookmarks();
  if (current.some((b) => b.page === page)) {
    const updated = current.filter((b) => b.page !== page);
    saveHafeziBookmarks(updated);
    return { bookmarks: updated, added: false };
  }
  const para = getHafeziParaForPage(page).para;
  const surah = getPrimaryHafeziSurahForPage(page);
  const entry: HafeziBookmark = {
    page,
    para,
    surahNumber: surah.number,
    surahNameEnglish: surah.englishName,
    surahNameBangla: surah.nameBangla,
    surahNameArabic: surah.nameArabic,
    timestamp: Date.now(),
  };
  const updated = [entry, ...current];
  saveHafeziBookmarks(updated);
  return { bookmarks: updated, added: true };
}

export function getHafeziPaperTheme(): HafeziPaperTheme {
  try {
    const raw = localStorage.getItem(HAFEZI_THEME_KEY);
    if (raw === 'classic' || raw === 'sepia' || raw === 'night') {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'sepia';
}

export function saveHafeziPaperTheme(theme: HafeziPaperTheme): void {
  try {
    localStorage.setItem(HAFEZI_THEME_KEY, theme);
  } catch {
    // ignore
  }
}
