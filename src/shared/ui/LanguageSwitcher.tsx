import { useTranslation } from 'react-i18next';
import { Languages } from '@/shared/icons';
import { changeLanguage, useLocale, type SupportedLanguage } from '@/shared/i18n';
import { Button } from './Button';

export type LanguageSwitcherProps = {
  /** أصناف إضافية على الزر (مثلًا ألوان الترويسة الداكنة). */
  className?: string | undefined;
};

/**
 * مبدّل اللغة عربي ⇄ إنجليزي — الزر الوحيد الذي يستدعي
 * `i18n.changeLanguage` في التطبيق. يعرض اسم اللغة الهدف
 * (`English`/`العربية`)، وتسميته الوصولية من i18n العام.
 * الاختيار يُحفظ في localStorage (`mespaha:lang`) عبر مستمع
 * `languageChanged` في `src/shared/i18n`، ويُقرأ `?lang=` عند التحميل.
 * يعيد رسم كل الموديولات لأنها تتتبّع اللغة عبر `useLocale()`.
 */
export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const next: SupportedLanguage = locale === 'ar' ? 'en' : 'ar';

  return (
    <Button
      variant="ghost"
      size="md"
      className={className}
      aria-label={
        next === 'en' ? t('common.language.switchToEnglish') : t('common.language.switchToArabic')
      }
      onClick={() => void changeLanguage(next)}
    >
      <Languages className="size-5" aria-hidden="true" />
      <span lang={next}>{next === 'en' ? 'English' : 'العربية'}</span>
    </Button>
  );
}
