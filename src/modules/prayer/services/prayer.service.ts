/**
 * خدمة مواقيت الصلاة (Aladhan) — طلب واحد للشهر عبر العميل الواحد
 * `aladhanClient` والمسار من `src/shared/api/endpoints.ts`، ولا fetch
 * مباشر ولا URL حرفي هنا.
 *
 * المنطق منسوخ من data/MoaqeetApi.js المُصلح: calendarByCity + trim +
 * فحص response.ok وcode===200 + try/catch، طلب واحد لا 17 طلبًا.
 */
import { aladhanClient } from '@/shared/api/client';
import { endpoints } from '@/shared/api/endpoints';
import { z } from 'zod';
import {
  PRAYER_CITY,
  PRAYER_COUNTRY,
  PRAYER_METHOD,
  PRAYER_TIME_ZONE,
} from '../constants/prayer.constants';
import {
  prayerCalendarResponseSchema,
  prayerTimingsResponseSchema,
} from '../schemas/prayer.schema';
import type { HijriDate, PrayerDay, PrayerKey, PrayerTime } from '../types/prayer.types';
import { buildPrayerTime } from '../utils/prayerTime';

/** نوع الجالب المحقون — يجعل الخدمة قابلة للاختبار بلا شبكة (DIP، قاعدة 02 §6). */
export type JsonFetcher = (path: string) => Promise<unknown>;

/** محول رفيع فوق العميل الواحد — يعيد JSON بعد أن يتحقق العميل من HTTP. */
export async function fetchJsonViaAladhan(path: string): Promise<unknown> {
  const response = await aladhanClient.get<unknown>(path);
  return response.data;
}

function calendarPath(today: { day: number; month: number; year: number }): string {
  return endpoints.aladhan.calendarByCity({
    year: today.year,
    month: today.month,
    city: PRAYER_CITY,
    country: PRAYER_COUNTRY,
    method: PRAYER_METHOD,
  });
}

/** مسار مواقيت يوم واحد — التاريخ بصيغة DD-MM-YYYY بتوقيت القاهرة. */
function timingsPath(today: { day: number; month: number; year: number }): string {
  const date = `${String(today.day).padStart(2, '0')}-${String(today.month).padStart(2, '0')}-${today.year}`;
  return endpoints.aladhan.timingsByCity({
    date,
    city: PRAYER_CITY,
    country: PRAYER_COUNTRY,
    method: PRAYER_METHOD,
  });
}

/** أجزاء تاريخ اليوم بتوقيت القاهرة — لمطابقة يوم API بدقة. */
export function cairoDateParts(now: Date): { day: number; month: number; year: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: PRAYER_TIME_ZONE,
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes): number => {
    const part = parts.find((p) => p.type === type);
    return part === undefined ? Number.NaN : Number(part.value);
  };
  return { day: get('day'), month: get('month'), year: get('year') };
}

const TIMING_KEYS: readonly PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const API_TIMING_KEYS: Record<PrayerKey, string> = {
  fajr: 'Fajr',
  sunrise: 'Sunrise',
  dhuhr: 'Dhuhr',
  asr: 'Asr',
  maghrib: 'Maghrib',
  isha: 'Isha',
};

/** يحوّل يومًا خامًا من API إلى PrayerDay، أو null إن نقص أي وقت. */
export function toPrayerDay(raw: unknown): PrayerDay | null {
  const parsed = z
    .object({ timings: z.record(z.string(), z.string()), date: z.unknown() })
    .safeParse(raw);
  if (!parsed.success) return null;
  const timings: PrayerTime[] = [];
  for (const key of TIMING_KEYS) {
    const built = buildPrayerTime(key, parsed.data.timings[API_TIMING_KEYS[key]]);
    if (built === null) return null;
    timings.push(built);
  }
  const hijriParsed = z
    .object({
      date: z.object({
        hijri: z.object({
          day: z.string(),
          month: z.object({ ar: z.string(), en: z.string() }),
          year: z.string(),
          weekday: z.object({ ar: z.string(), en: z.string() }),
        }),
        gregorian: z.object({
          day: z.string(),
          month: z.object({ number: z.number() }),
          year: z.string(),
        }),
      }),
    })
    .safeParse(raw);
  if (!hijriParsed.success) return null;
  const hijri: HijriDate = {
    weekdayAr: hijriParsed.data.date.hijri.weekday.ar,
    weekdayEn: hijriParsed.data.date.hijri.weekday.en,
    day: hijriParsed.data.date.hijri.day,
    monthAr: hijriParsed.data.date.hijri.month.ar,
    monthEn: hijriParsed.data.date.hijri.month.en,
    year: hijriParsed.data.date.hijri.year,
  };
  return {
    timings,
    hijri,
    gregorianDay: Number(hijriParsed.data.date.gregorian.day),
    gregorianMonth: hijriParsed.data.date.gregorian.month.number,
    gregorianYear: Number(hijriParsed.data.date.gregorian.year),
  };
}

/**
 * يجلب تقويم الشهر ويعيد مواقيت اليوم + الهجري.
 * يرمي Error عربيًا واضحًا عند فشل الشبكة أو رد غير صالح (503، بيانات ناقصة).
 *
 * الاحتياطي: إن فشل التقويم (شبكة/مهلة/رد غير صالح) يُجرَّب
 * timingsByCity ليوم واحد — رد أخف بكثير (1.3KB مقابل 40KB) وبنفس
 * البنية فيُحلَّل بنفس المحوّل؛ لا يُرمى الخطأ إلا إن فشل الاثنان.
 * السنة/الشهر/اليوم كلها بتوقيت القاهرة، لا بتوقيت الجهاز المحلي —
 * فطلب شهر بتوقيت محلي مختلف كان قد يطلب الشهر الخطأ عند حدود الشهر.
 */
export async function fetchTodayPrayer(
  fetcher: JsonFetcher = fetchJsonViaAladhan,
  now: Date = new Date(),
): Promise<PrayerDay> {
  const today = cairoDateParts(now);
  let json: unknown;
  try {
    json = await fetcher(calendarPath(today));
  } catch {
    return fetchTodayPrayerViaTimings(fetcher, today);
  }
  const parsed = prayerCalendarResponseSchema.safeParse(json);
  if (!parsed.success || parsed.data.code !== 200) {
    return fetchTodayPrayerViaTimings(fetcher, today);
  }
  const match =
    parsed.data.data.find(
      (d) =>
        Number(d.date.gregorian.day) === today.day &&
        d.date.gregorian.month.number === today.month &&
        Number(d.date.gregorian.year) === today.year,
    ) ?? parsed.data.data[Math.min(today.day - 1, parsed.data.data.length - 1)];
  if (match === undefined) {
    return fetchTodayPrayerViaTimings(fetcher, today);
  }
  const day = toPrayerDay(match);
  if (day === null) {
    return fetchTodayPrayerViaTimings(fetcher, today);
  }
  return day;
}

/** احتياطي اليوم الواحد؛ يرمي الخطأ العربي الموحّد إن فشل هو الآخر. */
async function fetchTodayPrayerViaTimings(
  fetcher: JsonFetcher,
  today: { day: number; month: number; year: number },
): Promise<PrayerDay> {
  let json: unknown;
  try {
    json = await fetcher(timingsPath(today));
  } catch (error) {
    throw new Error(
      `تعذّر الاتصال بخدمة مواقيت الصلاة: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`,
    );
  }
  const parsed = prayerTimingsResponseSchema.safeParse(json);
  if (!parsed.success || parsed.data.code !== 200) {
    throw new Error('خدمة مواقيت الصلاة ردّت ببيانات غير صالحة');
  }
  const day = toPrayerDay(parsed.data.data);
  if (day === null) {
    throw new Error('خدمة مواقيت الصلاة ردّت ببيانات غير صالحة');
  }
  return day;
}
