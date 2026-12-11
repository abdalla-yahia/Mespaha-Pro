/**
 * بطاقة التاريخ الهجري في الصف العلوي للرئيسية (الموك-أب): بطاقة
 * فاتحة بهلال ذهبي والتاريخ الهجري كبيرًا، مع تحية صباح/مساء حسب
 * ساعة القاهرة. نفس بيانات `usePrayerTimes` بلا منطق جديد.
 */
import { Moon } from 'lucide-react';
import { PRAYER_TIME_ZONE } from '../constants/prayer.constants';
import { usePrayerI18n } from '../hooks/useI18n';
import { usePrayerTimes } from '../hooks/usePrayerTimes';
import { HijriDate } from './HijriDate';
import { Card } from '@/shared/ui';

/** ساعة القاهرة الحالية (0–23) لتحية الصباح/المساء. */
function cairoHour(now: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: PRAYER_TIME_ZONE,
    hour: 'numeric',
    hour12: false,
  }).formatToParts(now);
  const part = parts.find((p) => p.type === 'hour');
  return (part === undefined ? 0 : Number(part.value)) % 24;
}

export function HijriHeroCard() {
  const { t } = usePrayerI18n();
  const request = usePrayerTimes();
  const greeting =
    cairoHour(new Date()) < 12 ? t('hijriGreetingMorning') : t('hijriGreetingEvening');

  return (
    <section aria-label={t('hijriTitle')}>
      <Card className="flex h-full min-h-44 flex-col items-center justify-center gap-2 p-6 text-center">
        <Moon className="size-8 text-gold-deep" aria-hidden="true" />
        {request.status === 'loading' ? (
          <p role="status">{t('loading')}</p>
        ) : request.status === 'error' ? (
          <p role="status">{t('hijriUnavailable')}</p>
        ) : (
          <>
            <div className="text-2xl font-bold leading-snug text-primary-ink">
              <HijriDate hijri={request.day.hijri} />
            </div>
            <p className="text-text-muted">{greeting}</p>
          </>
        )}
      </Card>
    </section>
  );
}
