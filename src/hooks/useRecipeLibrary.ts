import { useCallback, useEffect, useState } from 'react';

const FAVORITES_KEY = 'all_matka_favorites_v1';
const RECENT_KEY = 'all_matka_recent_v1';
const MAX_RECENT = 24;

function readStringArray(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeStringArray(key: string, values: string[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function useRecipeLibrary() {
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>(() =>
    typeof window === 'undefined' ? [] : readStringArray(FAVORITES_KEY)
  );
  const [recentSlugs, setRecentSlugs] = useState<string[]>(() =>
    typeof window === 'undefined' ? [] : readStringArray(RECENT_KEY)
  );

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === FAVORITES_KEY) setFavoriteSlugs(readStringArray(FAVORITES_KEY));
      if (e.key === RECENT_KEY) setRecentSlugs(readStringArray(RECENT_KEY));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleFavorite = useCallback((slug: string) => {
    setFavoriteSlugs((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev];
      writeStringArray(FAVORITES_KEY, next);
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (slug: string) => favoriteSlugs.includes(slug),
    [favoriteSlugs]
  );

  const recordRecent = useCallback((slug: string) => {
    setRecentSlugs((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, MAX_RECENT);
      writeStringArray(RECENT_KEY, next);
      return next;
    });
  }, []);

  const clearRecent = useCallback(() => {
    setRecentSlugs([]);
    writeStringArray(RECENT_KEY, []);
  }, []);

  return {
    favoriteSlugs,
    recentSlugs,
    toggleFavorite,
    isFavorite,
    recordRecent,
    clearRecent,
  };
}
