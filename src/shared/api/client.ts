import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import { API_BASE_URLS } from './endpoints';
import { toAppError } from '@/shared/errors';

export const API_TIMEOUT_MS = 30_000;

/**
 * يوحّد الأخطاء في AppError — الاعتراض الوحيد على العميل.
 *
 * لا تُضاف أي ترويسة مخصصة (مثل X-Request-Id) هنا إطلاقًا: كل عملاء
 * هذا الملف يكلّمون APIs عامة خارجية (Aladhan/Open-Meteo/…)، وأي ترويسة
 * غير مصرح بها في CORS تفرض preflight يفشل — Aladhan يسمح فقط بـ
 * Authorization, origin, if-none-match, Content-Type, Accept-Encoding،
 * وOpen-Meteo بقائمة مشابهة لا تشمل X-Request-Id — فيحجب المتصفح
 * الطلب كاملًا (خطأ شبكة) بينما ينجح نفس الطلب من curl. لذلك تبقى
 * الطلبات "بسيطة" (Accept فقط) بلا preflight.
 */
function attachInterceptors(client: AxiosInstance): AxiosInstance {
  client.interceptors.response.use(
    (response) => response,
    (error: unknown) => Promise.reject(toAppError(error)),
  );
  return client;
}

function createApiClient(baseURL: string, config?: AxiosRequestConfig): AxiosInstance {
  return attachInterceptors(
    axios.create({
      baseURL,
      timeout: API_TIMEOUT_MS,
      headers: { Accept: 'application/json' },
      ...config,
    }),
  );
}

/**
 * عميل HTTP الوحيد الافتراضي — قاعدته Aladhan (أكثر API استخدامًا).
 * لخدمة أخرى استخدم `createApiClient` أو أحد العملاء الجاهزين أدناه.
 */
export const apiClient: AxiosInstance = createApiClient(API_BASE_URLS.aladhan);

export const aladhanClient: AxiosInstance = apiClient;
export const openMeteoClient: AxiosInstance = createApiClient(API_BASE_URLS.openMeteo);
export const mp3quranClient: AxiosInstance = createApiClient(API_BASE_URLS.mp3quran);
export const archiveClient: AxiosInstance = createApiClient(API_BASE_URLS.archive);

export { createApiClient };
