/**
 * المدخل العام الوحيد لموديول المواقيت (قاعدة 02 §2).
 * الموديولات الأخرى تستورد من `@/modules/prayer` فقط.
 */
export { HijriDate } from './components/HijriDate';
export { HijriHeroCard } from './components/HijriHeroCard';
export { NextPrayerCountdown } from './components/NextPrayerCountdown';
export { NextPrayerHeroCard } from './components/NextPrayerHeroCard';
export { PrayerTimesCard } from './components/PrayerTimesCard';
export { PrayerTimesSkeleton } from './components/PrayerTimesSkeleton';
export { useAzan } from './hooks/useAzan';
export { useNextPrayer } from './hooks/useNextPrayer';
export { usePrayerTimes } from './hooks/usePrayerTimes';
export { fetchTodayPrayer } from './services/prayer.service';
export { PRAYER_TIME_ZONE } from './constants/prayer.constants';
export type {
  HijriDate as HijriDateType,
  NextPrayerEvent,
  NextPrayerState,
  PrayerDay,
  PrayerKey,
  PrayerRequestState,
  PrayerTime,
} from './types/prayer.types';
