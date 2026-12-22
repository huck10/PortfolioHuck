import { useCallback, useEffect, useState } from 'react';
import { uiAudio } from '../lib/uiAudio';

const BOOKMARKS_KEY = 'portfolio_bookmarks_v1';
const RECENTS_KEY = 'portfolio_recent_projects_v1';
const SFX_KEY = 'portfolio_ui_sfx_v1';
const ACCENT_KEY = 'kb-accent';

export type AccentPalette = 'cobalt' | 'ember' | 'emerald';

function readAccent(): AccentPalette {
  if (typeof window === 'undefined') return 'cobalt';
  try {
    const saved = window.localStorage.getItem(ACCENT_KEY);
    if (saved === 'cobalt' || saved === 'ember' || saved === 'emerald') return saved;
  } catch {
    // ignore
  }
  const attr = document.documentElement.dataset.accent;
  if (attr === 'cobalt' || attr === 'ember' || attr === 'emerald') return attr;
  return 'cobalt';
}

function readStringArray(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function readBool(key: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function usePortfolioPreferences() {
  const [bookmarks, setBookmarks] = useState<string[]>(() => readStringArray(BOOKMARKS_KEY));
  const [recentIds, setRecentIds] = useState<string[]>(() => readStringArray(RECENTS_KEY));
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => readBool(SFX_KEY));
  const [accent, setAccentState] = useState<AccentPalette>(() => readAccent());

  useEffect(() => {
    document.documentElement.dataset.accent = accent;
    try {
      window.localStorage.setItem(ACCENT_KEY, accent);
    } catch {
      // ignore storage errors
    }
  }, [accent]);

  useEffect(() => {
    uiAudio.setEnabled(sfxEnabled);
    try {
      window.localStorage.setItem(SFX_KEY, sfxEnabled ? '1' : '0');
    } catch {
      // ignore storage quota errors
    }
  }, [sfxEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECENTS_KEY, JSON.stringify(recentIds));
    } catch {
      // ignore
    }
  }, [recentIds]);

  const toggleBookmark = useCallback(
    (projectId: string): boolean => {
      const exists = bookmarks.includes(projectId);
      const added = !exists;
      setBookmarks((prev) =>
        prev.includes(projectId)
          ? prev.filter((id) => id !== projectId)
          : [projectId, ...prev]
      );
      uiAudio.playBookmark(added);
      return added;
    },
    [bookmarks]
  );

  const recordRecent = useCallback((projectId: string) => {
    setRecentIds((prev) => [projectId, ...prev.filter((id) => id !== projectId)].slice(0, 5));
  }, []);

  const toggleCompare = useCallback(
    (projectId: string): 'added' | 'removed' | 'full' => {
      const exists = compareIds.includes(projectId);
      const status: 'added' | 'removed' | 'full' = exists
        ? 'removed'
        : compareIds.length >= 2
        ? 'full'
        : 'added';
      setCompareIds((prev) => {
        if (prev.includes(projectId)) return prev.filter((id) => id !== projectId);
        if (prev.length >= 2) return [prev[1], projectId];
        return [...prev, projectId];
      });
      uiAudio.playToggle(status !== 'removed');
      return status;
    },
    [compareIds]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
  }, []);

  const toggleSfx = useCallback(() => {
    setSfxEnabled((prev) => !prev);
  }, []);

  const setAccent = useCallback((next: AccentPalette) => {
    setAccentState(next);
    uiAudio.playToggle(true);
  }, []);

  return {
    bookmarks,
    recentIds,
    compareIds,
    sfxEnabled,
    accent,
    setAccent,
    toggleBookmark,
    recordRecent,
    toggleCompare,
    clearCompare,
    toggleSfx,
  };
}
