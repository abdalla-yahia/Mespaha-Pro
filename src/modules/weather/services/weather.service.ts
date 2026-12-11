/**
 * خدمة الطقس (Open-Meteo) عبر العميل الواحد `openMeteoClient` والمسار من
 * `src/shared/api/endpoints.ts` — بلا fetch مباشر ولا URL حرفي.
 * المنطق من data/WeatherApi.js: عند الفشل يرمي خطأً وعلى المتصل إخفاء
 * الويدجت بدل عرض undefined.
 */
import { openMeteoClient } from '@/shared/api/client';
import { CAIRO_COORDINATES, endpoints } from '@/shared/api/endpoints';
import { weatherResponseSchema } from '../schemas/weather.schema';
import type { WeatherNow } from '../types/weather.types';

export type JsonFetcher = (path: string) => Promise<unknown>;

/** محول رفيع فوق العميل الواحد — يعيد JSON بعد أن يتحقق العميل من HTTP. */
export async function fetchJsonViaOpenMeteo(path: string): Promise<unknown> {
  const response = await openMeteoClient.get<unknown>(path);
  return response.data;
}

function weatherPath(): string {
  return endpoints.openMeteo.currentTemperature({
    latitude: CAIRO_COORDINATES.latitude,
    longitude: CAIRO_COORDINATES.longitude,
  });
}

/**
 * يعيد درجة الحرارة الحالية، أو يرمي Error عند فشل الطلب أو غياب القيمة.
 * لا يعيد undefined أبدًا — الويدجت يختفي عند الخطأ.
 */
export async function fetchWeather(
  fetcher: JsonFetcher = fetchJsonViaOpenMeteo,
): Promise<WeatherNow> {
  let json: unknown;
  try {
    json = await fetcher(weatherPath());
  } catch (error) {
    throw new Error(
      `تعذّر الاتصال بخدمة الطقس: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`,
    );
  }
  const parsed = weatherResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error('خدمة الطقس ردّت ببيانات غير صالحة');
  }
  const temperature = parsed.data.current.temperature_2m;
  if (!Number.isFinite(temperature)) {
    throw new Error('خدمة الطقس ردّت ببيانات غير صالحة');
  }
  return { temperatureCelsius: temperature };
}
