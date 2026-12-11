import { env } from './env';

/**
 * إعدادات التطبيق العامة — المكان الوحيد الذي تُشتق فيه القيم من البيئة.
 * لا تستورد import.meta.env من أي ملف آخر.
 */
export const appConfig = {
  appName: env.VITE_APP_NAME,
  routerBasename: env.VITE_ROUTER_BASENAME,
  defaultCity: env.VITE_DEFAULT_CITY,
  defaultCountry: env.VITE_DEFAULT_COUNTRY,
  prayerMethod: env.VITE_PRAYER_METHOD,
  moshafBasePath: env.VITE_MOSHAF_BASE_PATH,
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const;

export type AppConfig = typeof appConfig;
