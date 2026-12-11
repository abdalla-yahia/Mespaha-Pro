/**
 * شريط الأحاديث — يعرض الحديث كاملًا بلا اقتطاع (الإصلاح §4 في التقرير)،
 * مع راويه، وزر للانتقال إلى حديث آخر. سطر "رقم الحديث" حُذف — لا
 * وجود له في الموك-أب (الرقم يبقى في البيانات لا في العرض).
 */
import { useHadithTicker } from '../hooks/useHadithTicker';
import { useHomeI18n } from '../hooks/useI18n';
import { Button } from '@/shared/ui';

export function HadithTicker() {
  const { t } = useHomeI18n();
  const { hadith, next } = useHadithTicker();
  return (
    <section aria-label={t('hadithTitle')}>
      <h2>{t('hadithTitle')}</h2>
      <blockquote>
        <p>{hadith.text}</p>
        {hadith.narrator !== '' ? <footer>{hadith.narrator}</footer> : null}
      </blockquote>
      <Button type="button" variant="secondary" onClick={next} aria-label={t('nextHadith')}>
        {t('nextHadith')}
      </Button>
    </section>
  );
}
