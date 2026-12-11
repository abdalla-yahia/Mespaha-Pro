/**
 * وصول آمن إلى localStorage — قد يرمي في الوضع الخاص أو عند امتلائه،
 * فلا يجوز أن يكسر ذلك تحميل الصفحة (درس من النسخة القديمة حيث كان
 * `JSON.parse` لقيمة فاسدة يوقف تنفيذ الموديول كله).
 */

export function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // التخزين غير متاح — تستمر الجلسة بلا حفظ.
  }
}

export function safeGetNumber(key: string, fallback: number): number {
  const raw = safeGet(key);
  if (raw === null) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}
