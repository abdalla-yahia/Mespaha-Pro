/** اختبارات أدوات المواقيت: التحليل، AM/PM، العد التنازلي. */
import { describe, expect, it } from 'vitest';
import type { PrayerTime } from '../types/prayer.types';
import {
  buildPrayerTime,
  findNextPrayer,
  format12Hour,
  formatCountdown,
  parseTimingString,
} from '../utils/prayerTime';

function time(key: PrayerTime['key'], hour24: number, minute: number): PrayerTime {
  return { key, hour24, minute, minutesSinceMidnight: hour24 * 60 + minute };
}

const DAY: readonly PrayerTime[] = [
  time('fajr', 5, 6),
  time('sunrise', 6, 39),
  time('dhuhr', 11, 47),
  time('asr', 14, 37),
  time('maghrib', 16, 55),
  time('isha', 18, 18),
];

describe('parseTimingString', () => {
  it('يحلل "05:06 (EET)"', () => {
    expect(parseTimingString('05:06 (EET)')).toEqual({ hour24: 5, minute: 6 });
  });
  it('يعيد null بدل NaN لأي قيمة فاسدة', () => {
    expect(parseTimingString(undefined)).toBeNull();
    expect(parseTimingString('NaN:NaN')).toBeNull();
    expect(parseTimingString('25:99 (EET)')).toBeNull();
    expect(parseTimingString('')).toBeNull();
  });
  it('buildPrayerTime يعيد null عند وقت فاسد', () => {
    expect(buildPrayerTime('fajr', 'x')).toBeNull();
  });
});

describe('format12Hour — AM/PM من الساعة الفعلية', () => {
  it('الظهر 11:47 صباحًا AM لا PM', () => {
    expect(format12Hour(11, 47)).toEqual({ hour12: '11', minute: '47', period: 'AM' });
  });
  it('الفجر 05:06 AM، والعصر 14:37 ← 02:37 PM', () => {
    expect(format12Hour(5, 6)).toEqual({ hour12: '05', minute: '06', period: 'AM' });
    expect(format12Hour(14, 37)).toEqual({ hour12: '02', minute: '37', period: 'PM' });
  });
  it('منتصف الليل 00:05 ← 12:05 AM، والظهر تمامًا 12:00 ← 12:00 PM', () => {
    expect(format12Hour(0, 5)).toEqual({ hour12: '12', minute: '05', period: 'AM' });
    expect(format12Hour(12, 0)).toEqual({ hour12: '12', minute: '00', period: 'PM' });
  });
});

describe('findNextPrayer', () => {
  it('صباحًا قبل الفجر ← الفجر', () => {
    expect(findNextPrayer(DAY, 4 * 60)?.key).toBe('fajr');
  });
  it('بعد الفجر وقبل الشروق ← الشروق (حدث لا صلاة)', () => {
    const next = findNextPrayer(DAY, 5 * 60 + 30);
    expect(next?.key).toBe('sunrise');
    expect(next?.isPrayer).toBe(false);
  });
  it('بعد العشاء ← فجر الغد', () => {
    const next = findNextPrayer(DAY, 20 * 60);
    expect(next?.key).toBe('fajr');
    expect(next?.isTomorrow).toBe(true);
  });
  it('بلا مواقيت ← null (لا عدّ وهمي)', () => {
    expect(findNextPrayer([], 10 * 60)).toBeNull();
  });
});

describe('formatCountdown', () => {
  it('3661 ثانية ← 01:01:01، والسالب ← أصفار', () => {
    expect(formatCountdown(3661)).toEqual({ hours: '01', minutes: '01', seconds: '01' });
    expect(formatCountdown(-5)).toEqual({ hours: '00', minutes: '00', seconds: '00' });
  });
});
