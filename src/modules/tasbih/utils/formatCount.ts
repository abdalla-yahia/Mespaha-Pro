import type { Locale } from './translate';

/**
 * Counter numbers are shown with Latin digits, exactly as the legacy page
 * showed them (`0`, `42`), while still going through `Intl` (rule 03 §6)
 * instead of a hand-rolled formatter: `ar-EG-u-nu-latn` is Arabic locale
 * with the Latin numbering system.
 */
export function formatCount(count: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US').format(count);
}
