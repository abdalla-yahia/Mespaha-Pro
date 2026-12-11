/** التاريخ الهجري من رد API مباشرة — بلا أي +1 (الخطأ القديم). */
import { usePrayerI18n } from '../hooks/useI18n';
import type { HijriDate as HijriDateType } from '../types/prayer.types';

type HijriDateProps = { hijri: HijriDateType | null };

export function HijriDate({ hijri }: HijriDateProps) {
  const { t } = usePrayerI18n();
  if (hijri === null) {
    return <p role="status">{t('hijriUnavailable')}</p>;
  }
  return (
    <p role="status">
      <span>{hijri.weekdayAr}</span> <span>{hijri.day}</span> <span>{hijri.monthAr}</span>{' '}
      <span>{hijri.year}</span>
    </p>
  );
}
