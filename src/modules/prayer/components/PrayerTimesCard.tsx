/**
 * شبكة مواقيت الصلاة (الموك-أب): عنوان "مواقيت الصلاة اليوم — القاهرة"
 * مع تاريخ التحديث، ثم 6 بطاقات في صف واحد تلفّ عند الحاجة، والصلاة
 * التالية مميزة بالزمردي الغامق مع شارة "التالي".
 *
 * الحفاظ على الوظائف: نفس طلب المواقيت ونفس تنسيق 12 ساعة ونفس
 * القائمة الدلالية (`<ul>`/`<li>`)، فتبقى محددات الاختبارات والـ E2E
 * صالحة. العدّ التنازلي والهجري والأذان انتقلوا إلى بطاقتي الصف
 * العلوي (`NextPrayerHeroCard` / `HijriHeroCard`) — هذا المكوّن
 * يعرض الشبكة فقط.
 */
import { Moon, MoonStar, Sun, SunDim, Sunrise, Sunset } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { usePrayerI18n } from '../hooks/useI18n';
import { useNextPrayer } from '../hooks/useNextPrayer';
import { usePrayerTimes } from '../hooks/usePrayerTimes';
import type { PrayerKey, PrayerTime } from '../types/prayer.types';
import { MISSING_VALUE } from '../utils/prayerTime';
import { PrayerTimesSkeleton } from './PrayerTimesSkeleton';
import { Button } from '@/shared/ui';

/**
 * ترتيب العرض كما رسمه الموك-أب المعتمَد يمين←يسار: الفجر، المغرب،
 * العصر، الظهر، الشروق، العشاء — غير زمني قصدًا (قرار موثّق من
 * التدقيق)، وهو يخص العرض فقط؛ منطق "الصلاة القادمة" يستخدم
 * `PRAYER_ORDER` الزمني كما هو.
 */
const PRAYER_DISPLAY_ORDER: readonly PrayerKey[] = [
  'fajr',
  'maghrib',
  'asr',
  'dhuhr',
  'sunrise',
  'isha',
] as const;

const PRAYER_ICONS: Record<PrayerKey, LucideIcon> = {
  fajr: MoonStar,
  sunrise: Sunrise,
  dhuhr: Sun,
  asr: SunDim,
  maghrib: Sunset,
  isha: Moon,
};

function PrayerTile({ time, isNext }: { time: PrayerTime; isNext: boolean }) {
  const { t } = usePrayerI18n();
  // صيغة 24 ساعة كما في الموك-أب ("05:08"، بلا AM/PM).
  const time24 = `${String(time.hour24).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`;
  const Icon = PRAYER_ICONS[time.key];
  return (
    <li
      className={
        isNext
          ? 'relative rounded-card border-2 border-gold bg-primary p-4 pt-5 text-center text-primary-on shadow-md'
          : 'relative rounded-card border border-border bg-surface p-4 text-center shadow-sm'
      }
    >
      {isNext ? (
        <span className="absolute -top-3 start-1/2 -translate-x-1/2 rounded-pill bg-gold px-3 py-1 text-sm font-bold whitespace-nowrap text-gold-on shadow-sm">
          {t('nextBadge')}
        </span>
      ) : null}
      <Icon
        className={isNext ? 'mx-auto size-7 text-gold-light' : 'mx-auto size-7 text-gold-deep'}
        aria-hidden="true"
      />
      <p className="mt-2 text-lg font-bold">{t(`prayers.${time.key}`)}</p>
      <p>
        <time dateTime={time24} dir="ltr" className="tnum text-2xl font-black">
          {time24}
        </time>
      </p>
    </li>
  );
}

/** التاريخ الميلادي بصيغة "30 ديسمبر 2025" (أرقام لاتينية كما في الموك-أب). */
function formatGregorian(
  day: { gregorianDay: number; gregorianMonth: number; gregorianYear: number },
  locale: 'ar' | 'en',
): string {
  const date = new Date(Date.UTC(day.gregorianYear, day.gregorianMonth - 1, day.gregorianDay));
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-u-nu-latn' : 'en', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function PrayerTimesCard() {
  const { t, locale } = usePrayerI18n();
  const request = usePrayerTimes();
  const timings = request.status === 'success' ? request.day.timings : null;
  const nextPrayer = useNextPrayer(timings);
  const nextKey = nextPrayer.status === 'ready' ? nextPrayer.next.key : null;

  if (request.status === 'loading') return <PrayerTimesSkeleton />;
  if (request.status === 'error') {
    return (
      <section role="alert" aria-label={t('title')}>
        <h2>{t('title')}</h2>
        <p>{t('error')}</p>
        <Button type="button" variant="primary" onClick={request.retry}>
          {t('retry')}
        </Button>
      </section>
    );
  }
  const { day } = request;
  const ordered = PRAYER_DISPLAY_ORDER.map((key) =>
    day.timings.find((time) => time.key === key),
  ).filter((time): time is PrayerTime => time !== undefined);
  return (
    <section aria-label={t('title')}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2>{t('titleToday')}</h2>
        <p className="text-sm text-text-muted">
          {t('updated')}: {formatGregorian(day, locale)}
        </p>
      </div>
      {ordered.length === 0 ? (
        <p role="status">{MISSING_VALUE}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-3 lg:grid-cols-6">
          {ordered.map((time) => (
            <PrayerTile key={time.key} time={time} isNext={time.key === nextKey} />
          ))}
        </ul>
      )}
    </section>
  );
}
