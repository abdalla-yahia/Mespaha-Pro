/** العد التنازلي للحدث القادم — عرضي فقط، يحسبه useNextPrayer. */
import { usePrayerI18n } from '../hooks/useI18n';
import type { NextPrayerState } from '../types/prayer.types';
import { MISSING_VALUE, formatCountdown } from '../utils/prayerTime';

type NextPrayerCountdownProps = { state: NextPrayerState };

export function NextPrayerCountdown({ state }: NextPrayerCountdownProps) {
  const { t } = usePrayerI18n();
  if (state.status === 'unavailable') {
    return (
      <p role="status">
        {t('nextPrayer')}: {MISSING_VALUE}
      </p>
    );
  }
  const { next } = state;
  const remaining = formatCountdown(next.remainingSeconds);
  const totalMinutes = Math.trunc(next.remainingSeconds / 60);
  const showWarning = totalMinutes >= 1 && totalMinutes <= 9;
  return (
    <div role="timer" aria-live="off">
      <p>
        {t('nextPrayer')}: {t(`prayers.${next.key}`)}
        {next.isTomorrow ? ` (${t('tomorrow')})` : ''}
      </p>
      <p>
        {t('remaining')}:{' '}
        <span dir="ltr" className="tnum">
          {remaining.hours}:{remaining.minutes}:{remaining.seconds}
        </span>
      </p>
      {showWarning ? <p role="alert">{t('warningSoon')}</p> : null}
    </div>
  );
}
