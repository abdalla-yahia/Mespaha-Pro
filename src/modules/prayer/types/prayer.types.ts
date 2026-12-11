/** الأنواع العامة لموديول المواقيت — بلا `any` وبلا `as` على بيانات الشبكة. */

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type PrayerTime = {
  readonly key: PrayerKey;
  /** الساعة بنظام 24 ساعة كما جاءت من API. */
  readonly hour24: number;
  readonly minute: number;
  /** دقائق منذ منتصف الليل — للمقارنة والعد التنازلي. */
  readonly minutesSinceMidnight: number;
};

export type HijriDate = {
  readonly weekdayAr: string;
  readonly weekdayEn: string;
  readonly day: string;
  readonly monthAr: string;
  readonly monthEn: string;
  readonly year: string;
};

export type PrayerDay = {
  readonly timings: readonly PrayerTime[];
  readonly hijri: HijriDate;
  /** يوم ميلادي كما في رد API — لمطابقة يوم اليوم بدقة. */
  readonly gregorianDay: number;
  readonly gregorianMonth: number;
  readonly gregorianYear: number;
};

/** حالة طلب واحدة ممكنة في كل مرة (discriminated union — قاعدة 02 §5). */
export type PrayerRequestState =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly retry: () => void }
  | { readonly status: 'success'; readonly day: PrayerDay };

export type NextPrayerEvent = {
  readonly key: PrayerKey;
  /** الشروق حدث وليس صلاة — لا أذان له. */
  readonly isPrayer: boolean;
  /** هل هو فجر الغد (بعد العشاء)؟ */
  readonly isTomorrow: boolean;
  /** الثواني المتبقية حتى الحدث. */
  readonly remainingSeconds: number;
};

export type NextPrayerState =
  { readonly status: 'ready'; readonly next: NextPrayerEvent } | { readonly status: 'unavailable' };
