import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../services/tasbihStorage';
import { createTasbihStore } from '../store/tasbihStore';
import { DHIKR_PHRASES } from '../data/phrases';

/**
 * Store-level tests of the fixed semantics (legacy `js/app.js` + report §8):
 * save-then-restore, restore with nothing saved, "الذكر" keeping the saved
 * counts, confirmed reset clearing them, phrase selection switching the
 * saved count, and the live counter incrementing.
 */
describe('createTasbihStore', () => {
  let store: ReturnType<typeof createTasbihStore>;
  let storage: Storage;

  beforeEach(() => {
    storage = createMemoryStorage();
    store = createTasbihStore(storage);
  });

  const count = () => store.getState().count;
  const incrementTimes = (n: number) => {
    for (let i = 0; i < n; i++) store.getState().increment();
  };

  it('increments the live counter and leaves the label untouched', () => {
    incrementTimes(3);
    expect(count()).toBe(3);
    expect(store.getState().labelValue).toBe(0);
  });

  it('save adds the live count to the saved count, then zeroes the display', () => {
    incrementTimes(3);
    store.getState().save();
    expect(count()).toBe(0);
    expect(store.getState().saved).toEqual({ الذكر: 3 });
    expect(store.getState().labelValue).toBe(3);
    incrementTimes(2);
    store.getState().save();
    expect(store.getState().saved).toEqual({ الذكر: 5 });
  });

  it('restore loads the saved count and returns true', () => {
    incrementTimes(42);
    store.getState().save();
    incrementTimes(2);
    expect(store.getState().restore()).toBe(true);
    expect(count()).toBe(42);
    expect(store.getState().labelValue).toBe(42);
  });

  it('restore with nothing saved returns false and keeps the counter', () => {
    incrementTimes(4);
    expect(store.getState().restore()).toBe(false);
    expect(count()).toBe(4);
    expect(store.getState().labelValue).toBe(0);
  });

  it('startNewDhikr zeroes the display without touching the saved counts', () => {
    incrementTimes(42);
    store.getState().save();
    store.getState().startNewDhikr();
    expect(count()).toBe(0);
    expect(store.getState().labelValue).toBe(0);
    expect(store.getState().currentDhikr).toBe('الذكر');
    expect(store.getState().saved).toEqual({ الذكر: 42 });
    expect(store.getState().restore()).toBe(true);
    expect(count()).toBe(42);
  });

  it('confirmReset zeroes the counter and clears saved counts only', () => {
    incrementTimes(5);
    store.getState().save();
    store.getState().selectPhrase(DHIKR_PHRASES[3]!);
    incrementTimes(2);
    store.getState().save();
    store.getState().confirmReset();
    expect(count()).toBe(0);
    expect(store.getState().saved).toEqual({});
    expect(store.getState().labelValue).toBe(0);
    expect(store.getState().currentDhikr).toBe('اللهُ أكبَرْ');
    // Unrelated storage is untouched — the store owns one namespaced key.
    storage.setItem('volume_audio', '0.8');
    store.getState().confirmReset();
    expect(storage.getItem('volume_audio')).toBe('0.8');
  });

  it('selectPhrase switches the saved count and the label, not the live count', () => {
    incrementTimes(2);
    const akbar = DHIKR_PHRASES[3]!;
    store.getState().selectPhrase(akbar);
    expect(store.getState().currentDhikr).toBe('اللهُ أكبَرْ');
    expect(count()).toBe(2);
    expect(store.getState().labelValue).toBe(0);
    store.getState().save();
    expect(store.getState().saved).toEqual({ 'اللهُ أكبَرْ': 2 });

    store.getState().selectPhrase(DHIKR_PHRASES[0]!);
    expect(store.getState().labelValue).toBe(0);
    store.getState().selectPhrase(akbar);
    expect(store.getState().labelValue).toBe(2);
    expect(store.getState().accent).toBe('#b2dfdb');
  });

  it('persists saved state across store instances (reload)', () => {
    incrementTimes(9);
    store.getState().save();
    const reloaded = createTasbihStore(storage);
    expect(reloaded.getState().saved).toEqual({ الذكر: 9 });
    expect(reloaded.getState().labelValue).toBe(9);
    // …but the live counter always starts at 0.
    expect(reloaded.getState().count).toBe(0);
  });
});
