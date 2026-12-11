/**
 * أدوات الساعة الحية — تنسيق 12 ساعة عبر Intl بتوقيت القاهرة،
 * بأرقام لاتينية كما في app.js القديم (لا أرقام عربية مشرقية).
 */
import { PRAYER_TIME_ZONE } from '@/modules/prayer';

export type ClockParts = {
  readonly hour12: string;
  readonly minute: string;
  readonly second: string;
  readonly period: 'AM' | 'PM';
};

const cairoFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: PRAYER_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
  numberingSystem: 'latn',
});

export function formatClock(now: Date): ClockParts {
  const parts = cairoFormatter.formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes): string => {
    const part = parts.find((p) => p.type === type);
    return part === undefined ? '00' : part.value;
  };
  const hour = Number(get('hour'));
  return {
    hour12: String(hour).padStart(2, '0'),
    minute: get('minute'),
    second: get('second'),
    period: get('dayPeriod') === 'PM' ? 'PM' : 'AM',
  };
}

export type ClockParts24 = {
  readonly hour24: string;
  readonly minute: string;
  readonly second: string;
};

const cairoFormatter24 = new Intl.DateTimeFormat('en-US', {
  timeZone: PRAYER_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
  numberingSystem: 'latn',
});

/**
 * الساعة بنظام 24 ساعة بتوقيت القاهرة ("13:42:08") — صيغة بطاقة
 * الساعة في الموك-أب. منتصف الليل 00 لا 24.
 */
export function formatClock24(now: Date): ClockParts24 {
  const parts = cairoFormatter24.formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes): string => {
    const part = parts.find((p) => p.type === type);
    return part === undefined ? '00' : part.value;
  };
  return {
    hour24: String(Number(get('hour')) % 24).padStart(2, '0'),
    minute: get('minute'),
    second: get('second'),
  };
}

/**
 * التاريخ الميلادي بتوقيت القاهرة بصيغة "الثلاثاء، 30 ديسمبر 2025"
 * (أرقام لاتينية كما في الموك-أب؛ `ar-u-nu-latn` يثبّت الأرقام
 * اللاتينية مع أسماء الأشهر العربية).
 */
export function formatCairoDate(now: Date, locale: 'ar' | 'en'): string {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-u-nu-latn' : 'en', {
    timeZone: PRAYER_TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);
}
