import { describe, expect, it } from 'vitest';
import { TASBIH_STORAGE_KEY } from '../constants/tasbih.constants';
import { DHIKR_PHRASES } from '../data/phrases';
import {
  createMemoryStorage,
  loadPersistedState,
  savePersistedState,
} from '../services/tasbihStorage';

describe('tasbihStorage', () => {
  it('loads defaults from empty storage', () => {
    const storage = createMemoryStorage();
    expect(loadPersistedState(storage, DHIKR_PHRASES)).toEqual({
      currentDhikr: 'الذكر',
      saved: {},
      labelValue: 0,
    });
  });

  it('round-trips a saved state through the single namespaced key', () => {
    const storage = createMemoryStorage();
    savePersistedState(storage, {
      currentDhikr: 'اللهُ أكبَرْ',
      saved: { الذكر: 42, 'اللهُ أكبَرْ': 5 },
      labelValue: 5,
    });
    expect(storage.getItem(TASBIH_STORAGE_KEY)).toContain('اللهُ أكبَرْ');
    expect(loadPersistedState(storage, DHIKR_PHRASES)).toEqual({
      currentDhikr: 'اللهُ أكبَرْ',
      saved: { الذكر: 42, 'اللهُ أكبَرْ': 5 },
      labelValue: 5,
    });
  });

  it('degrades to defaults on a corrupt payload instead of throwing', () => {
    const storage = createMemoryStorage();
    storage.setItem(TASBIH_STORAGE_KEY, '{not json');
    expect(loadPersistedState(storage, DHIKR_PHRASES)).toEqual({
      currentDhikr: 'الذكر',
      saved: {},
      labelValue: 0,
    });
    storage.setItem(TASBIH_STORAGE_KEY, JSON.stringify({ saved: { الذكر: -3 } }));
    expect(loadPersistedState(storage, DHIKR_PHRASES).saved).toEqual({});
  });

  it('migrates legacy bare phrase keys and removes them', () => {
    const storage = createMemoryStorage();
    storage.setItem('الذكر', '42');
    storage.setItem('اللهُ أكبَرْ', '5');
    storage.setItem('volume_audio', '0.8');
    const state = loadPersistedState(storage, DHIKR_PHRASES);
    expect(state.saved).toEqual({ الذكر: 42, 'اللهُ أكبَرْ': 5 });
    expect(state.labelValue).toBe(42);
    expect(storage.getItem('الذكر')).toBeNull();
    expect(storage.getItem('اللهُ أكبَرْ')).toBeNull();
    // Unrelated keys are untouched by the migration.
    expect(storage.getItem('volume_audio')).toBe('0.8');
  });

  it('does not migrate when new-format data already exists', () => {
    const storage = createMemoryStorage();
    savePersistedState(storage, { currentDhikr: 'الذكر', saved: { الذكر: 7 }, labelValue: 7 });
    storage.setItem('اللهُ أكبَرْ', '99');
    const state = loadPersistedState(storage, DHIKR_PHRASES);
    expect(state.saved).toEqual({ الذكر: 7 });
    expect(storage.getItem('اللهُ أكبَرْ')).toBe('99');
  });

  it('ignores invalid legacy values', () => {
    const storage = createMemoryStorage();
    storage.setItem('الذكر', 'not-a-number');
    storage.setItem('اللهُ أكبَرْ', '-4');
    expect(loadPersistedState(storage, DHIKR_PHRASES).saved).toEqual({});
  });
});
