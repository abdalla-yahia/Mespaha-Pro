/**
 * أدوات نقية لمواقيت الصلاة — منسوخ المنطق من app.js القديم (timeParts +
 * العد التنازلي + AM/PM)، لا الكود حرفيًا. كلها دوال نقية قابلة للاختبار.
 */
import { PRAYER_ORDER } from '../constants/prayer.constants';
import type { NextPrayerEvent, PrayerKey, PrayerTime } from '../types/prayer.types';

/** "05:06 (EET)" ← [5, 6]؛ وأي قيمة غير صالحة ← null (لا NaN أبدًا). */
export function parseTimingString(raw: unknown): { hour24: number; minute: number } | null {
  if (typeof raw !== 'string') return null;
  const match = raw.match(/^(\d{1,2}):(\d{2})/);
  if (match === null) return null;
  const hour24 = Number(match[1]);
  const minute = Number(match[2]);
  if (!Number.isInteger(hour24) || !Number.isInteger(minute)) return null;
  return hour24 >= 0 && hour24 < 24 && minute >= 0 && minute < 60 ? { hour24, minute } : null;
}

/** يبني وقت صلاة واحدًا من السلسلة الخام؛ null عند أي قيمة فاسدة. */
export function buildPrayerTime(key: PrayerKey, raw: unknown): PrayerTime | null {
  const parsed = parseTimingString(raw);
  if (parsed === null) return null;
  return {
    key,
    hour24: parsed.hour24,
    minute: parsed.minute,
    minutesSinceMidnight: parsed.hour24 * 60 + parsed.minute,
  };
}

/** 24 ساعة ← 12 ساعة + AM/PM من الساعة الفعلية (الظهر 11:47 ← 11:47 AM). */
export function format12Hour(
  hour24: number,
  minute: number,
): {
  hour12: string;
  minute: string;
  period: 'AM' | 'PM';
} {
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12Value = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return {
    hour12: String(hour12Value).padStart(2, '0'),
    minute: String(minute).padStart(2, '0'),
    period,
  };
}

/**
 * الصلاة/الحدث القادم من قائمة مواقيت اليوم.
 * بعد العشاء يعود فجر الغد (isTomorrow) — لا عدّ من قيمة وهمية.
 * التعقيد O(n) على 6 عناصر ثابتة.
 */
export function findNextPrayer(
  timings: readonly PrayerTime[],
  nowMinutesSinceMidnight: number,
): NextPrayerEvent | null {
  const ordered = PRAYER_ORDER.map((key) => timings.find((t) => t.key === key)).filter(
    (t): t is PrayerTime => t !== undefined,
  );
  if (ordered.length === 0) return null;
  for (const time of ordered) {
    if (time.minutesSinceMidnight > nowMinutesSinceMidnight) {
      return {
        key: time.key,
        isPrayer: time.key !== 'sunrise',
        isTomorrow: false,
        remainingSeconds: (time.minutesSinceMidnight - nowMinutesSinceMidnight) * 60,
      };
    }
  }
  const fajr = ordered.find((t) => t.key === 'fajr');
  if (fajr === undefined) return null;
  return {
    key: 'fajr',
    isPrayer: true,
    isTomorrow: true,
    remainingSeconds: (24 * 60 - nowMinutesSinceMidnight + fajr.minutesSinceMidnight) * 60,
  };
}

/** ثوانٍ ← ساعات/دقائق/ثوانٍ مهيأة بصفر بادئ للعرض. */
export function formatCountdown(totalSeconds: number): {
  hours: string;
  minutes: string;
  seconds: string;
} {
  const safe = Math.max(0, Math.trunc(totalSeconds));
  return {
    hours: String(Math.trunc(safe / 3600)).padStart(2, '0'),
    minutes: String(Math.trunc((safe % 3600) / 60)).padStart(2, '0'),
    seconds: String(safe % 60).padStart(2, '0'),
  };
}

/** القيمة المعروضة عند غياب البيانات — شرطة، لا NaN ولا undefined. */
export const MISSING_VALUE = '—';
