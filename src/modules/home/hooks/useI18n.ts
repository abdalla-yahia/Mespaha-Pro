/** ترجمة مصغّرة لموديول home من ملفات i18n الخاصة به (ar افتراضيًا). */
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

export function useHomeI18n(): { t: (key: string) => string; locale: 'ar' | 'en' } {
  // كان يقرأ document.documentElement.lang مرة واحدة عند التركيب
  // (useState initializer) فلا يتحدّث أبدًا عند تبديل اللغة؛ الآن يتتبّع
  // حدث languageChanged العام عبر useLocale() فيعيد الرسم معها.
  const locale = useLocale();
  const messages = locale === 'ar' ? ar : en;
  return {
    t: (key: string) => lookup(messages, key) ?? lookup(ar, key) ?? key,
    locale,
  };
}
