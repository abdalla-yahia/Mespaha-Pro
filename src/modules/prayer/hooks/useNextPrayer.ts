/**
 * خطاف العد التنازلي للحدث القادم — يحسب من الأوقات الفعلية كل ثانية،
 * ويتوقف بشكل صحيح عند غياب المواقيت (لا عدّ من قيمة وهمية).
 */
import { useEffect, useState } from 'react';
import { PRAYER_TIME_ZONE } from '../constants/prayer.constants';
import type { NextPrayerState, PrayerTime } from '../types/prayer.types';
import { findNextPrayer } from '../utils/prayerTime';

function nowMinutesInCairo(now: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: PRAYER_TIME_ZONE,
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes): number => {
    const part = parts.find((p) => p.type === type);
    return part === undefined ? 0 : Number(part.value);
  };
  const hour = get('hour') % 24;
  return hour * 60 + get('minute') + get('second') / 60;
}

export function useNextPrayer(timings: readonly PrayerTime[] | null): NextPrayerState {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (timings === null || timings.length === 0) return { status: 'unavailable' };
  const next = findNextPrayer(timings, nowMinutesInCairo(now));
  if (next === null) return { status: 'unavailable' };
  // الثواني تُحسب من اللحظة الفعلية (now يتحدث كل ثانية)، لا من الدقائق فقط.
  return {
    status: 'ready',
    next: { ...next, remainingSeconds: Math.max(0, Math.floor(next.remainingSeconds)) },
  };
}
