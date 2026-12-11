/** ثوابت موديول المواقيت — المدينة/الطريقة من config/env (القيم الافتراضية Cairo/Egypt/5). */
import { env } from '@/config/env';
import type { PrayerKey } from '../types/prayer.types';

export const PRAYER_CITY = env.VITE_DEFAULT_CITY;
export const PRAYER_COUNTRY = env.VITE_DEFAULT_COUNTRY;
/** الهيئة المصرية العامة للمساحة — كما في الكود القديم المُصلح. */
export const PRAYER_METHOD = env.VITE_PRAYER_METHOD;
export const PRAYER_TIME_ZONE = 'Africa/Cairo';

/** ترتيب الأحداث اليومية كما في العد التنازلي القديم (الشروق حدث لا صلاة). */
export const PRAYER_ORDER: readonly PrayerKey[] = [
  'fajr',
  'sunrise',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
] as const;

export const PRAYER_KEYS: Record<PrayerKey, string> = {
  fajr: 'Fajr',
  sunrise: 'Sunrise',
  dhuhr: 'Dhuhr',
  asr: 'Asr',
  maghrib: 'Maghrib',
  isha: 'Isha',
};

/**
 * صوت الأذان — الملف منسوخ من Audio/azan12.mp3 القديم إلى public/audio/.
 * المسار نسبي لـ BASE_URL ليعمل على GitHub Pages (/Mespaha-Pro/) كما على Vercel.
 */
export const AZAN_AUDIO_SRC = `${import.meta.env.BASE_URL}audio/azan12.mp3`;
/** مدة عرض طبقة الأذان كما في الكود القديم (3.36 دقيقة). */
export const AZAN_OVERLAY_MS = 3.36 * 60 * 1000;

/**
 * مفاتيح الاستعلام من `src/shared/api/queryKeys.ts` (المصنع المركزي،
 * ووكيل التأسيس أضاف فيه prayer.calendarByCity) — لا مفاتيح محلية هنا.
 */

/** التقويم شهري وثابت تقريبًا: يُعاد جلبه كل 30 دقيقة (لعبور منتصف الليل). */
export const PRAYER_STALE_TIME_MS = 30 * 60 * 1000;
export const PRAYER_GC_TIME_MS = 12 * 60 * 60 * 1000;
export const PRAYER_REFETCH_INTERVAL_MS = 30 * 60 * 1000;
export const PRAYER_RETRY_COUNT = 2;
