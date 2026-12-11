import { z } from 'zod';
import { FAVORITES_STORAGE_KEY } from '../constants/radioConstants';

/**
 * Radio favourites, persisted in localStorage as an array of station URLs
 * (URLs are the stable identity: API ids are numbers, Cairo's id is a
 * string). Storage is injected so tests run against a fake. Corrupt or
 * non-array payloads degrade to an empty list instead of throwing.
 * Complexity: O(n) membership via a Set built once per call.
 */

const favoritesSchema = z.array(z.string().url());

export function loadFavorites(storage: Storage): ReadonlySet<string> {
  const raw = storage.getItem(FAVORITES_STORAGE_KEY);
  if (!raw) return new Set();
  try {
    const parsed = favoritesSchema.safeParse(JSON.parse(raw));
    return parsed.success ? new Set(parsed.data) : new Set();
  } catch {
    return new Set();
  }
}

export function saveFavorites(storage: Storage, favorites: ReadonlySet<string>): void {
  storage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...favorites]));
}

/** Toggle one station; returns the new set (favourites first in the UI). */
export function toggleFavorite(
  storage: Storage,
  favorites: ReadonlySet<string>,
  stationUrl: string,
): ReadonlySet<string> {
  const next = new Set(favorites);
  if (next.has(stationUrl)) next.delete(stationUrl);
  else next.add(stationUrl);
  saveFavorites(storage, next);
  return next;
}

/** Favourites first (stable order), then the rest in list order. */
export function sortByFavorite<T extends { url: string }>(
  stations: readonly T[],
  favorites: ReadonlySet<string>,
): T[] {
  return [...stations].sort((a, b) => {
    const aFav = favorites.has(a.url) ? 0 : 1;
    const bFav = favorites.has(b.url) ? 0 : 1;
    return aFav - bFav;
  });
}
