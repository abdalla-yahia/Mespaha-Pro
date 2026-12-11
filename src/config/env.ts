import { z } from 'zod';

/**
 * متغيرات البيئة العامة (VITE_*) — تُقرأ بـ Zod عند بدء التشغيل،
 * وأي قيمة غير صالحة تُسقط التشغيل فورًا بدل أن تنكسر الميزة بصمت.
 * كل القيم اختيارية ولها افتراضيات آمنة، فالتطبيق يعمل بلا ملف .env.
 * لا أسرار هنا إطلاقًا: كل الـ APIs الخارجية مجانية وبلا مفاتيح.
 */
const envSchema = z.object({
  VITE_APP_NAME: z.string().min(1).default('المسبحة'),
  VITE_ROUTER_BASENAME: z.string().default(''),
  VITE_DEFAULT_CITY: z.string().min(1).default('Cairo'),
  VITE_DEFAULT_COUNTRY: z.string().min(1).default('Egypt'),
  VITE_PRAYER_METHOD: z.coerce.number().int().min(0).max(23).default(5),
  VITE_ALADHAN_BASE_URL: z.string().url().default('https://api.aladhan.com/v1'),
  VITE_OPEN_METEO_BASE_URL: z.string().url().default('https://api.open-meteo.com/v1'),
  VITE_MP3QURAN_BASE_URL: z.string().url().default('https://mp3quran.net/api/v3'),
  VITE_ARCHIVE_BASE_URL: z.string().url().default('https://archive.org'),
  VITE_MOSHAF_BASE_PATH: z.string().min(1).default('moshaf'),
});

export type Env = z.infer<typeof envSchema>;

/** Parsed and validated environment. Throws at startup on any invalid value. */
export const env: Env = envSchema.parse(import.meta.env);
