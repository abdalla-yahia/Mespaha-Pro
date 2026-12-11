import { create, type StoreApi, type UseBoundStore } from 'zustand';
import { DEFAULT_DHIKR } from '../constants/tasbih.constants';
import { DHIKR_PHRASES } from '../data/phrases';
import {
  createMemoryStorage,
  loadPersistedState,
  savePersistedState,
} from '../services/tasbihStorage';
import type { DhikrPhrase, TasbihStore } from '../types/tasbih.types';

/**
 * State decision (rule 03 §2): Zustand — not a `persist` middleware and not
 * a dozen `useState`s in the component. The counter, the phrase list and
 * the four action buttons are siblings under `HomePage` and share this
 * state; the controller hook (`hooks/useTasbih.ts`) is the only consumer
 * the components talk to.
 *
 * Why no `persist` middleware: the live count must NOT survive a reload
 * (legacy: the circle always starts at 0, only saved counts persist), the
 * legacy bare-key migration needs a custom load, and "تصفير العداد" must
 * clear only dhikr data. Persistence therefore goes through the explicit
 * storage service (`services/tasbihStorage.ts`), called at the end of each
 * mutating action. `increment` and a failed `restore` touch no persisted
 * field and write nothing.
 */
export function createTasbihStore(storage?: Storage): UseBoundStore<StoreApi<TasbihStore>> {
  const store: Storage =
    storage ?? (typeof localStorage !== 'undefined' ? localStorage : createMemoryStorage());
  const initial = loadPersistedState(store, DHIKR_PHRASES);

  return create<TasbihStore>()((set, get) => {
    const persist = () => {
      const { currentDhikr, saved, labelValue } = get();
      savePersistedState(store, { currentDhikr, saved, labelValue });
    };

    return {
      count: 0,
      currentDhikr: initial.currentDhikr,
      saved: initial.saved,
      labelValue: initial.labelValue,
      accent: null,
      restoreFailed: false,

      increment: () => {
        set((s) => ({ count: s.count + 1, restoreFailed: false }));
      },

      save: () => {
        const { currentDhikr, saved, count } = get();
        const next = (saved[currentDhikr] ?? 0) + count;
        set({
          saved: { ...saved, [currentDhikr]: next },
          count: 0,
          labelValue: next,
          restoreFailed: false,
        });
        persist();
      },

      restore: () => {
        const { currentDhikr, saved } = get();
        const value = saved[currentDhikr];
        if (value === undefined) {
          set({ restoreFailed: true });
          return false;
        }
        set({ count: value, labelValue: value, restoreFailed: false });
        persist();
        return true;
      },

      startNewDhikr: () => {
        // Display only: the saved counts are untouched (clearing them is
        // the confirmed "تصفير العداد" action's job).
        set({
          currentDhikr: DEFAULT_DHIKR,
          count: 0,
          labelValue: 0,
          accent: null,
          restoreFailed: false,
        });
        persist();
      },

      selectPhrase: (phrase: DhikrPhrase) => {
        const { saved } = get();
        set({
          currentDhikr: phrase.text,
          labelValue: saved[phrase.text] ?? 0,
          accent: phrase.accent,
          restoreFailed: false,
        });
        persist();
      },

      confirmReset: () => {
        // Only dhikr data is cleared — the single namespaced key means
        // nothing else in localStorage is touched.
        set({ count: 0, saved: {}, labelValue: 0, restoreFailed: false });
        persist();
      },
    };
  });
}

/** App-wide singleton; tests use `createTasbihStore(fakeStorage)` instead. */
export const useTasbihStore = createTasbihStore();
