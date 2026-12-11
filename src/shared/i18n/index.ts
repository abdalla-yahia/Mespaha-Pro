import { useEffect, useState } from 'react';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { ar } from './locales/ar';
import { en } from './locales/en';

export const SUPPORTED_LANGUAGES = ['ar', 'en'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: SupportedLanguage = 'ar';

/**
 * مفتاح التخزين الأساسي للغة. مفاتيح قديمة/بديلة تُقرأ أيضًا عند التحميل
 * (هارنس E2E يزرع `locale`/`lang`/غيرها) لكن الكتابة تتم هنا فقط.
 */
export const LANGUAGE_STORAGE_KEY = 'mespaha:lang';
const LANGUAGE_STORAGE_KEYS: readonly string[] = [
  LANGUAGE_STORAGE_KEY,
  'locale',
  'lang',
  'i18n-locale',
  'language',
  'mespaha-locale',
];

const RTL_LANGUAGES: ReadonlySet<string> = new Set(['ar']);

/** يضبط lang و dir على <html> حسب اللغة الحالية. */
function applyDocumentDirection(language: string): void {
  const isRtl = RTL_LANGUAGES.has(language);
  document.documentElement.lang = language;
  document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
}

export function isSupportedLanguage(value: string): value is SupportedLanguage {
  return (SUPPORTED_LANGUAGES as ReadonlyArray<string>).includes(value);
}

/**
 * اللغة الأولية عند التحميل — الترتيب مقصود:
 * 1. معامل الاستعلام `?lang=ar|en` (يستخدمه هارنس E2E لكل مشروع).
 * 2. localStorage (اختيار المستخدم المحفوظ أو ما زرعه الهارنس).
 * 3. العربية الافتراضية.
 */
function resolveInitialLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const fromQuery = new URLSearchParams(window.location.search).get('lang');
    if (fromQuery !== null && isSupportedLanguage(fromQuery)) return fromQuery;
    for (const key of LANGUAGE_STORAGE_KEYS) {
      const stored = window.localStorage.getItem(key);
      if (stored !== null && isSupportedLanguage(stored)) return stored;
    }
  } catch {
    // التخزين أو الاستعلام غير متاح — الافتراضي.
  }
  return DEFAULT_LANGUAGE;
}

void i18n.use(initReactI18next).init({
  resources: { ar, en },
  lng: resolveInitialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

applyDocumentDirection(i18n.language);
i18n.on('languageChanged', (language: string) => {
  applyDocumentDirection(language);
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // التخزين غير متاح (وضع خاص مثلًا) — اللغة تعمل للجلسة فقط.
  }
});

export async function changeLanguage(language: SupportedLanguage): Promise<void> {
  await i18n.changeLanguage(language);
}

/**
 * اللغة الحالية من i18next العام — يعيد الرسم عند `languageChanged`.
 *
 * لماذا يوجد هذا الخطاف: الموديولات تترجم بمترجمين محليين يأخذون
 * `locale` خاصية (ملفات `i18n/ar.json` الخاصة بكل موديول، لا موارد
 * i18next العامة)، وكان الافتراضي `'ar'` ثابتًا فلا شيء يعيد رسمها.
 * ترحيل الموديولات العشرة كلها إلى `useTranslation` كان سيعني دمج كل
 * ملفات JSON المحلية في الموارد العامة — تغيير واسع وقت تجميد الدمج.
 * بدل ذلك يأخذ كل مكوّن `locale ?? useLocale()` فيبقى الخاصية الصريحة
 * (الاختبارات) هي الغالبة، ويتتبّع الغائبُ اللغة العامة ويعيد الرسم.
 */
export function useLocale(): SupportedLanguage {
  const [language, setLanguage] = useState<SupportedLanguage>(() =>
    isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE,
  );

  useEffect(() => {
    const onLanguageChanged = (next: string): void => {
      if (isSupportedLanguage(next)) setLanguage(next);
    };
    i18n.on('languageChanged', onLanguageChanged);
    return () => {
      i18n.off('languageChanged', onLanguageChanged);
    };
  }, []);

  return language;
}

export default i18n;
