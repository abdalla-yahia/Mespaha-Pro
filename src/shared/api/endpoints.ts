import { env } from '@/config/env';

/**
 * قواعد كل الـ APIs الخارجية — المكان الوحيد الذي تعيش فيه.
 * كلها خدمات مجانية مفتوحة بلا مفاتيح. المصدر المرجعي: النسخة الستاتيك القديمة
 * (data/MoaqeetApi.js, data/WeatherApi.js, data/Radios.js, data/archiveAudio.js, js/app.js).
 */
export const API_BASE_URLS = {
  aladhan: env.VITE_ALADHAN_BASE_URL,
  openMeteo: env.VITE_OPEN_METEO_BASE_URL,
  mp3quran: env.VITE_MP3QURAN_BASE_URL,
  archive: env.VITE_ARCHIVE_BASE_URL,
} as const;

/** إحداثيات القاهرة المستخدمة في النسخة القديمة لخدمة Open-Meteo. */
export const CAIRO_COORDINATES = { latitude: 30.0444, longitude: 31.2357 } as const;

export const endpoints = {
  aladhan: {
    /**
     * تقويم شهري حسب المدينة — لا يحتاج Geocoding إطلاقًا، وهو أثبت من
     * calendarByAddress الذي كان يفشل 503 بسبب مسافة زائدة في اسم المدينة.
     * تُقصّ المسافات الزائدة من المدينة/البلد قبل بناء الرابط.
     */
    calendarByCity: ({
      year,
      month,
      city,
      country,
      method,
    }: {
      year: number;
      month: number;
      city: string;
      country: string;
      method: number;
    }): string =>
      `/calendarByCity/${year}/${month}?city=${encodeURIComponent(city.trim())}&country=${encodeURIComponent(country.trim())}&method=${method}`,
    /**
     * مواقيت يوم واحد — بديل خفيف (1.3KB مقابل 40KB للشهر) يُستخدم
     * كاحتياطي عندما يفشل تقويم الشهر أو يتجاوز المهلة؛ الرد بنفس بنية
     * يوم التقويم (timings + date.hijri/gregorian) فيُحلَّل بنفس المحوّل.
     */
    timingsByCity: ({
      date,
      city,
      country,
      method,
    }: {
      date: string;
      city: string;
      country: string;
      method: number;
    }): string =>
      `/timingsByCity/${date}?city=${encodeURIComponent(city.trim())}&country=${encodeURIComponent(country.trim())}&method=${method}`,
  },
  openMeteo: {
    /** درجة الحرارة الحالية — `current=temperature_2m` فقط. */
    currentTemperature: ({
      latitude,
      longitude,
    }: {
      latitude: number;
      longitude: number;
    }): string => `/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`,
  },
  mp3quran: {
    /** قائمة إذاعات القرآن الكريم. */
    radios: (): string => '/radios',
  },
  archive: {
    /** ملف صوتي من archive.org: https://archive.org/download/<collection>/<file> */
    download: ({ collection, file }: { collection: string; file: string }): string =>
      `/download/${encodeURIComponent(collection)}/${encodeURIComponent(file)}`,
    /** عنصر Menshawy-1 عبر المضيف المباشر ia600708 (النسخة القديمة). */
    menshawyItem: ({ city, file }: { city: string; file: string }): string =>
      `https://ia600708.us.archive.org/10/items/Menshawy-1/${encodeURIComponent(city)}/${encodeURIComponent(file)}`,
  },
} as const;
