/**
 * بطاقة "الصلاة القادمة" في الصف العلوي للرئيسية (الموك-أب): بطاقة
 * زمردي غامق بالعدّ التنازلي الحي. تملك طلب المواقيت والعدّ التنازلي
 * والأذان — نُقلت طبقة الأذان هنا من PrayerTimesCard لأنها تحتاج
 * الصلاة القادمة نفسها. لا منطق جديد: نفس الخطافات ونفس النصوص.
 */
import { useAzan } from '../hooks/useAzan';
import { usePrayerI18n } from '../hooks/useI18n';
import { useNextPrayer } from '../hooks/useNextPrayer';
import { usePrayerTimes } from '../hooks/usePrayerTimes';
import { MISSING_VALUE, formatCountdown } from '../utils/prayerTime';
import { Button, Card } from '@/shared/ui';

export function NextPrayerHeroCard() {
  const { t } = usePrayerI18n();
  const request = usePrayerTimes();
  const timings = request.status === 'success' ? request.day.timings : null;
  const nextPrayer = useNextPrayer(timings);
  const next = nextPrayer.status === 'ready' ? nextPrayer.next : null;
  const { azanActive, dismissAzan } = useAzan(next);
  const remaining = next === null ? null : formatCountdown(next.remainingSeconds);
  const totalMinutes = next === null ? 0 : Math.trunc(next.remainingSeconds / 60);
  const showWarning = totalMinutes >= 1 && totalMinutes <= 9;

  return (
    <section aria-label={t('nextPrayer')}>
      <Card className="flex h-full min-h-44 flex-col items-center justify-center gap-1 border-primary-deep bg-primary p-6 text-center text-primary-on shadow-md">
        {request.status === 'loading' ? (
          <p role="status">{t('loading')}</p>
        ) : request.status === 'error' ? (
          <>
            <p role="alert">{t('error')}</p>
            <Button type="button" variant="secondary" onClick={request.retry}>
              {t('retry')}
            </Button>
          </>
        ) : next === null || remaining === null ? (
          <p role="status">
            {t('nextPrayer')}: {MISSING_VALUE}
          </p>
        ) : (
          <>
            {/*
              تسمية ذهبية فاتحة كبيرة عريضة (نص كبير ≥ 3:1 على الزمردي
              في الوضعين، 5.71 فاتح / 3.82 داكن)، والعدّ أبيض ضخم.
            */}
            <p className="text-xl font-bold text-gold-light">
              {t('nextPrayer')}: {t(`prayers.${next.key}`)}
              {next.isTomorrow ? ` (${t('tomorrow')})` : ''}
            </p>
            <p role="timer" aria-live="off" className="tnum text-5xl font-black leading-tight">
              <time
                dateTime={`PT${remaining.hours}H${remaining.minutes}M${remaining.seconds}S`}
                dir="ltr"
              >
                {remaining.hours}:{remaining.minutes}:{remaining.seconds}
              </time>
            </p>
            <p>
              {t('untilAzan')} {t(`prayers.${next.key}`)}
            </p>
            {showWarning ? <p role="alert">{t('warningSoon')}</p> : null}
          </>
        )}
        {azanActive ? (
          <div role="alertdialog" aria-label={t('azanTitle')}>
            <p>{t('azanTitle')}</p>
            {t('azanLines')
              .split('|')
              .map((line) => (
                <p key={line}>{line}</p>
              ))}
            <Button type="button" variant="secondary" onClick={dismissAzan}>
              {t('azanClose')}
            </Button>
          </div>
        ) : null}
      </Card>
    </section>
  );
}
