/** The general dhikr: default `currentDhikr` and its legacy storage key. */
export const DEFAULT_DHIKR = 'الذكر';

/**
 * Single localStorage key for the whole module. The legacy page stored each
 * count under a bare phrase key (`"الذكر"`, `"اللهُ أكبَرْ"`, …); one
 * namespaced key means "تصفير العداد" can clear dhikr counts without
 * touching other modules' data (radio volume, user-added sites, …).
 */
export const TASBIH_STORAGE_KEY = 'mespaha:tasbih:v1';
