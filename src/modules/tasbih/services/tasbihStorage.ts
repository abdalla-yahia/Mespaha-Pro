import { z } from 'zod';
import { DEFAULT_DHIKR, TASBIH_STORAGE_KEY } from '../constants/tasbih.constants';
import type { DhikrPhrase, TasbihPersistedState } from '../types/tasbih.types';

/**
 * Persistence for the tasbih module — one namespaced localStorage key holding
 * the current dhikr, the per-dhikr saved counts and the label value. Storage
 * is injected so tests run against a fake. Corrupt payloads degrade to
 * defaults instead of throwing (legacy rule: a corrupt stored value must
 * never kill the module).
 *
 * Legacy migration: the old static page stored each count under a bare
 * phrase key (`"الذكر"`, `"اللهُ أكبَرْ"`, …). On first load with no new key,
 * those keys are read into the new shape and then removed, so a user
 * upgrading from the static site keeps their saved counts.
 * Complexity: O(p) on the phrase list, once per load.
 */

const persistedSchema = z.object({
  currentDhikr: z.string().min(1),
  saved: z.record(z.string(), z.number().int().nonnegative()),
  labelValue: z.number().int().nonnegative(),
});

const DEFAULT_STATE: TasbihPersistedState = {
  currentDhikr: DEFAULT_DHIKR,
  saved: {},
  labelValue: 0,
};

function readLegacyCount(storage: Storage, key: string): number | null {
  const raw = storage.getItem(key);
  if (raw === null) return null;
  const value = Number(raw);
  return Number.isInteger(value) && value >= 0 ? value : null;
}

export function loadPersistedState(
  storage: Storage,
  phrases: readonly DhikrPhrase[],
): TasbihPersistedState {
  const raw = storage.getItem(TASBIH_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = persistedSchema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data;
    } catch {
      // Corrupt payload: fall through to defaults.
    }
    return DEFAULT_STATE;
  }

  // No new-format data: migrate legacy bare phrase keys, then remove them.
  const saved: Record<string, number> = {};
  const legacyKeys = new Set<string>([DEFAULT_DHIKR, ...phrases.map((p) => p.text)]);
  for (const key of legacyKeys) {
    const value = readLegacyCount(storage, key);
    if (value !== null) saved[key] = value;
    storage.removeItem(key);
  }
  return {
    currentDhikr: DEFAULT_DHIKR,
    saved,
    labelValue: saved[DEFAULT_DHIKR] ?? 0,
  };
}

export function savePersistedState(storage: Storage, state: TasbihPersistedState): void {
  storage.setItem(TASBIH_STORAGE_KEY, JSON.stringify(state));
}

/** In-memory `Storage` fallback for environments without `localStorage`. */
export function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key: string) => data.get(key) ?? null,
    key: (index: number) => [...data.keys()][index] ?? null,
    removeItem: (key: string) => {
      data.delete(key);
    },
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}
