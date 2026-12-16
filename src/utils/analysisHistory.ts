/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FullAnalysisResponse } from '../types/grammar';

export interface AnalysisHistoryItem {
  id: string;
  timestamp: number;
  inputText: string;
  diacritizedText: string;
  sentenceType: string;
  wordCount: number;
  isQuranic: boolean;
  quranSurah?: string;
  quranAyah?: string | number;
  summary: string;
  result: FullAnalysisResponse;
}

const STORAGE_KEY = 'noor_analysis_history';
const MAX_HISTORY_ITEMS = 60;

function notifyHistoryChanged() {
  try {
    window.dispatchEvent(new Event('noor_history_updated'));
  } catch {
    // Ignore in non-browser environments
  }
}

export function getAnalysisHistory(): AnalysisHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const items = JSON.parse(raw);
    return Array.isArray(items) ? items : [];
  } catch (err) {
    console.error('Failed to load analysis history:', err);
    return [];
  }
}

export function saveAnalysisToHistory(result: FullAnalysisResponse): AnalysisHistoryItem[] {
  try {
    const current = getAnalysisHistory();
    const cleanText = (result.input || result.diacritizedText).trim();

    // Remove existing item with same input text to avoid duplicates
    const removedDuplicates: string[] = [];
    const filtered = current.filter((item) => {
      const isDup =
        item.inputText.trim() === cleanText || item.diacritizedText.trim() === cleanText;
      if (isDup && item.id) {
        removedDuplicates.push(item.id);
      }
      return !isDup;
    });

    const newItem: AnalysisHistoryItem = {
      id: `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
      inputText: cleanText,
      diacritizedText: result.diacritizedText || cleanText,
      sentenceType: result.sentenceType || 'مفردة / جملة',
      wordCount: result.words?.length || 1,
      isQuranic: Boolean(result.isQuranic),
      quranSurah: result.quranReference?.surahNameEnglish || result.quranReference?.surahNameArabic,
      quranAyah: result.quranReference?.ayahNumber,
      summary: result.analysisSummary || '',
      result,
    };

    const updated = [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    notifyHistoryChanged();
    try {
      for (const oldId of removedDuplicates) {
        window.dispatchEvent(new CustomEvent('noor_history_deleted', { detail: { id: oldId } }));
      }
      window.dispatchEvent(new CustomEvent('noor_history_added', { detail: newItem }));
    } catch {
      // ignore
    }
    return updated;
  } catch (err) {
    console.error('Failed to save to analysis history:', err);
    return getAnalysisHistory();
  }
}

export function deleteHistoryItem(id: string): AnalysisHistoryItem[] {
  try {
    const current = getAnalysisHistory();
    const updated = current.filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    notifyHistoryChanged();
    try {
      window.dispatchEvent(new CustomEvent('noor_history_deleted', { detail: { id } }));
    } catch {
      // ignore
    }
    return updated;
  } catch (err) {
    console.error('Failed to delete history item:', err);
    return getAnalysisHistory();
  }
}

export function clearAnalysisHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    notifyHistoryChanged();
  } catch (err) {
    console.error('Failed to clear analysis history:', err);
  }
}
