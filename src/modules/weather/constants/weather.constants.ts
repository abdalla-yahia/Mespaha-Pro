/** ثوابت موديول الطقس — الإحداثيات من `src/shared/api/endpoints.ts`. */
import { CAIRO_COORDINATES } from '@/shared/api/endpoints';

export const WEATHER_LATITUDE = CAIRO_COORDINATES.latitude;
export const WEATHER_LONGITUDE = CAIRO_COORDINATES.longitude;

/**
 * مفاتيح الاستعلام من `src/shared/api/queryKeys.ts` (المصنع المركزي،
 * ووكيل التأسيس أضاف فيه weather.current) — لا مفاتيح محلية هنا.
 */

/** الطقس يتغير ببطء: طازج 10 دقائق، ويبقى في الكاش 30 دقيقة. */
export const WEATHER_STALE_TIME_MS = 10 * 60 * 1000;
export const WEATHER_GC_TIME_MS = 30 * 60 * 1000;
export const WEATHER_RETRY_COUNT = 2;
