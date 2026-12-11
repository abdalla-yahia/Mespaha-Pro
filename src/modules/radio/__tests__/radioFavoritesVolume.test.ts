import { beforeEach, describe, expect, it } from 'vitest';
import { FAVORITES_STORAGE_KEY } from '../constants/radioConstants';
import { loadFavorites, sortByFavorite, toggleFavorite } from '../services/radioFavorites';
import { clampVolume, loadVolume, saveVolume } from '../services/radioVolume';

/** Minimal in-memory Storage for tests. */
function memoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => [...store.keys()][index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

const CAIRO = 'https://stream.radiojar.com/8s5u5tpdtwzuv';
const OTHER = 'https://backup.qurango.net/radio/ahmad_alajmy';

describe('radioFavorites', () => {
  let storage: Storage;
  beforeEach(() => {
    storage = memoryStorage();
  });

  it('starts empty and toggles a station on and off', () => {
    expect(loadFavorites(storage).size).toBe(0);
    let favs = toggleFavorite(storage, loadFavorites(storage), CAIRO);
    expect(favs.has(CAIRO)).toBe(true);
    expect(loadFavorites(storage).has(CAIRO)).toBe(true);
    favs = toggleFavorite(storage, favs, CAIRO);
    expect(favs.has(CAIRO)).toBe(false);
    expect(loadFavorites(storage).size).toBe(0);
  });

  it('degrades corrupt stored data to an empty set', () => {
    storage.setItem(FAVORITES_STORAGE_KEY, 'not-json{');
    expect(loadFavorites(storage).size).toBe(0);
    storage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify({ wrong: 'shape' }));
    expect(loadFavorites(storage).size).toBe(0);
  });

  it('sorts favourites first, keeping list order otherwise', () => {
    const stations = [
      { url: CAIRO, name: 'Cairo' },
      { url: OTHER, name: 'Other' },
    ];
    const sorted = sortByFavorite(stations, new Set([OTHER]));
    expect(sorted[0]?.url).toBe(OTHER);
    expect(sorted[1]?.url).toBe(CAIRO);
  });
});

describe('radioVolume — legacy `volume_audio` key', () => {
  let storage: Storage;
  beforeEach(() => {
    storage = memoryStorage();
  });

  it('defaults to 1 and round-trips through the legacy key', () => {
    expect(loadVolume(storage)).toBe(1);
    saveVolume(storage, 0.7);
    expect(storage.getItem('volume_audio')).toBe('0.7');
    expect(loadVolume(storage)).toBe(0.7);
  });

  it('clamps out-of-range and unparsable values', () => {
    expect(clampVolume(2)).toBe(1);
    expect(clampVolume(-1)).toBe(0);
    expect(clampVolume(Number.NaN)).toBe(1);
    storage.setItem('volume_audio', 'garbage');
    expect(loadVolume(storage)).toBe(1);
  });
});
