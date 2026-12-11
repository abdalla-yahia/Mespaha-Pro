/** مخططات Zod لرد Aladhan — التحقق وقت التشغيل قبل أي استخدام. */
import { z } from 'zod';

const timingsSchema = z.object({
  Fajr: z.string(),
  Sunrise: z.string(),
  Dhuhr: z.string(),
  Asr: z.string(),
  Maghrib: z.string(),
  Isha: z.string(),
});

const hijriSchema = z.object({
  day: z.string(),
  month: z.object({ ar: z.string(), en: z.string() }),
  year: z.string(),
  weekday: z.object({ ar: z.string(), en: z.string() }),
});

const gregorianSchema = z.object({
  day: z.string(),
  month: z.object({ number: z.number() }),
  year: z.string(),
});

const calendarDaySchema = z.object({
  timings: timingsSchema,
  date: z.object({ hijri: hijriSchema, gregorian: gregorianSchema }),
});

/** رد تقويم الشهر كاملًا — مصفوفة غير فارغة وكود 200 يُفحصان في الخدمة. */
export const prayerCalendarResponseSchema = z.object({
  code: z.number(),
  data: z.array(calendarDaySchema).min(1),
});

export type PrayerCalendarResponse = z.infer<typeof prayerCalendarResponseSchema>;

/** رد مواقيت يوم واحد — نفس بنية يوم التقويم، بلا مصفوفة. */
export const prayerTimingsResponseSchema = z.object({
  code: z.number(),
  data: calendarDaySchema,
});

export type PrayerTimingsResponse = z.infer<typeof prayerTimingsResponseSchema>;
