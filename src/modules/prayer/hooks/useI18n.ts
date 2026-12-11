/** ترجمة مصغّرة لموديول المواقيت من ملفات i18n الخاصة به (ar افتراضيًا). */
import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { useLocale } from '@/shared/i18n';

type Messages = typeof ar;

function lookup(messages: Messages, key: string): string | undefined {
  return key
    .split('.')
    .reduce<unknown>(
      (current, part) =>
        current !== null && typeof current === 'object'
          ? (current as Record<string, unknown>)[part]
          : undefined,
      messages,
    ) as string | undefined;
}

/** يعيد دالة t(key) — بلا نصوص hard-coded في المكونات (قاعدة 03 §6). */
export function usePrayerI18n(): { t: (key: string) => string; locale: 'ar' | 'en' } {
  // كان يقرأ document.documentElement.lang مرة واحدة عند التركيب
  // فلا يتحدّث عند تبديل اللغة؛ الآن يتتبّعها عبر useLocale().
  const locale = useLocale();
  const messages = locale === 'ar' ? ar : en;
  return {
    t: (key: string) => lookup(messages, key) ?? lookup(ar, key) ?? key,
    locale,
  };
}
