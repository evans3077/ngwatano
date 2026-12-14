import { useEffect, useState } from 'react';

export type ReadingComfortMode = 'standard' | 'enhanced';

const STORAGE_KEY = 'ngwatano_reading_comfort_v1';
const UPDATE_EVENT = 'ngwatano-reading-comfort-updated';

export function getReadingComfort(): ReadingComfortMode {
  if (typeof window === 'undefined') return 'standard';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === 'enhanced' ? 'enhanced' : 'standard';
  } catch {
    return 'standard';
  }
}

export function applyReadingComfort(mode: ReadingComfortMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (mode === 'enhanced') {
    root.dataset.readingComfort = 'enhanced';
  } else {
    delete root.dataset.readingComfort;
  }
}

export function setReadingComfort(mode: ReadingComfortMode): void {
  applyReadingComfort(mode);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    window.dispatchEvent(new Event(UPDATE_EVENT));
  }
}

export function useReadingComfort(): [ReadingComfortMode, () => void, (mode: ReadingComfortMode) => void] {
  const [mode, setMode] = useState<ReadingComfortMode>(() => getReadingComfort());

  useEffect(() => {
    const sync = () => {
      const current = getReadingComfort();
      applyReadingComfort(current);
      setMode(current);
    };
    sync();
    window.addEventListener(UPDATE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(UPDATE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggle = () => {
    setReadingComfort(mode === 'enhanced' ? 'standard' : 'enhanced');
  };

  return [mode, toggle, setReadingComfort];
}
