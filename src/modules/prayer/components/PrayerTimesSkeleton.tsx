/** هيكل تحميل بمقاس التخطيط الحقيقي — بلا قفزات عند وصول البيانات. */
import { usePrayerI18n } from '../hooks/useI18n';
import { PRAYER_ORDER } from '../constants/prayer.constants';

export function PrayerTimesSkeleton() {
  const { t } = usePrayerI18n();
  return (
    <section aria-busy="true" aria-label={t('loading')}>
      <h2>{t('title')}</h2>
      <p>{t('city')}</p>
      <ul>
        {PRAYER_ORDER.map((key) => (
          <li key={key}>
            <span>{t(`prayers.${key}`)}</span> <span>—</span>
          </li>
        ))}
      </ul>
      <p>{t('loading')}</p>
    </section>
  );
}
