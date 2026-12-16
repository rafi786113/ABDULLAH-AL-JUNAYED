/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface QuranBookmark {
  surahNumber: number;
  ayahNumber: number;
  surahNameArabic: string;
  surahNameBangla: string;
  surahNameEnglish: string;
  ayahSnippet: string;
  timestamp: number;
}

export interface LastReadPosition {
  surahNumber: number;
  ayahNumber: number;
  surahNameArabic: string;
  surahNameBangla: string;
  surahNameEnglish: string;
  timestamp: number;
}

const BOOKMARKS_STORAGE_KEY = 'noor_quran_bookmarks_v1';
const LAST_READ_STORAGE_KEY = 'noor_quran_last_read_v1';

export function getQuranBookmarks(): QuranBookmark[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Error reading Quran bookmarks:', e);
    return [];
  }
}

export function saveQuranBookmarks(bookmarks: QuranBookmark[]): void {
  try {
    localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarks));
  } catch (e) {
    console.error('Error saving Quran bookmarks:', e);
  }
}

export function addQuranBookmark(bookmark: QuranBookmark): QuranBookmark[] {
  const current = getQuranBookmarks();
  // Avoid duplicate for exact same surah and ayah
  const filtered = current.filter(
    (b) => !(b.surahNumber === bookmark.surahNumber && b.ayahNumber === bookmark.ayahNumber)
  );
  const updated = [bookmark, ...filtered];
  saveQuranBookmarks(updated);
  try {
    window.dispatchEvent(new CustomEvent('noor_bookmark_added', { detail: bookmark }));
    window.dispatchEvent(new Event('noor_bookmarks_updated'));
  } catch {
    // ignore
  }
  return updated;
}

export function removeQuranBookmark(surahNumber: number, ayahNumber: number): QuranBookmark[] {
  const current = getQuranBookmarks();
  const updated = current.filter(
    (b) => !(b.surahNumber === surahNumber && b.ayahNumber === ayahNumber)
  );
  saveQuranBookmarks(updated);
  try {
    window.dispatchEvent(
      new CustomEvent('noor_bookmark_removed', { detail: { surahNumber, ayahNumber } })
    );
    window.dispatchEvent(new Event('noor_bookmarks_updated'));
  } catch {
    // ignore
  }
  return updated;
}

export function isAyahBookmarked(surahNumber: number, ayahNumber: number): boolean {
  const current = getQuranBookmarks();
  return current.some(
    (b) => b.surahNumber === surahNumber && b.ayahNumber === ayahNumber
  );
}

export function getLastReadPosition(): LastReadPosition | null {
  try {
    const raw = localStorage.getItem(LAST_READ_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading last read position:', e);
    return null;
  }
}

export function saveLastReadPosition(pos: LastReadPosition): void {
  try {
    localStorage.setItem(LAST_READ_STORAGE_KEY, JSON.stringify(pos));
    window.dispatchEvent(new CustomEvent('noor_last_read_updated', { detail: pos }));
  } catch (e) {
    console.error('Error saving last read position:', e);
  }
}
