// Mock payloads for the external APIs the app depends on.
// Values match the verified reference from the static-site review
// (Aladhan calendarByCity, Cairo, method 5, December 2026):
// Fajr 05:06, Sunrise 06:39, Dhuhr 11:47, Asr 14:37, Maghrib 16:55,
// Isha 18:18, Hijri 28 Jumada al-Akhirah 1448 (Tuesday).
// The sandbox browser has no external internet, so E2E must never
// depend on the live services.

export const REFERENCE_TIMINGS = {
  Fajr: '05:06',
  Sunrise: '06:39',
  Dhuhr: '11:47',
  Asr: '14:37',
  Maghrib: '16:55',
  Isha: '18:18',
} as const;

export const REFERENCE_HIJRI_DAY = '28';
export const REFERENCE_HIJRI_MONTH_EN = 'Jumādá al-Ākhirah';
export const REFERENCE_HIJRI_YEAR = '1448';
export const REFERENCE_WEATHER_CELSIUS = 17.5;

function aladhanDay(day: number) {
  const dd = String(day).padStart(2, '0');
  const timings: Record<string, string> = {
    Fajr: `${REFERENCE_TIMINGS.Fajr} (EET)`,
    Sunrise: `${REFERENCE_TIMINGS.Sunrise} (EET)`,
    Dhuhr: `${REFERENCE_TIMINGS.Dhuhr} (EET)`,
    Asr: `${REFERENCE_TIMINGS.Asr} (EET)`,
    Sunset: '16:55 (EET)',
    Maghrib: `${REFERENCE_TIMINGS.Maghrib} (EET)`,
    Isha: `${REFERENCE_TIMINGS.Isha} (EET)`,
    Imsak: '04:56 (EET)',
    Midnight: '23:00 (EET)',
    Firstthird: '21:06 (EET)',
    Lastthird: '01:06 (EET)',
  };
  return {
    timings,
    date: {
      readable: `${dd} Dec 2026`,
      timestamp: '1796236800',
      hijri: {
        date: `${REFERENCE_HIJRI_DAY}-06-${REFERENCE_HIJRI_YEAR}`,
        format: 'DD-MM-YYYY',
        day: REFERENCE_HIJRI_DAY,
        weekday: { en: 'Al Thalaata', ar: 'الثلاثاء' },
        month: { number: 6, en: REFERENCE_HIJRI_MONTH_EN, ar: 'جمادى الآخرة' },
        year: REFERENCE_HIJRI_YEAR,
        designation: { abbreviated: 'AH', expanded: 'Anno Hegirae' },
        holidays: [],
      },
      gregorian: {
        date: `${dd}-12-2026`,
        format: 'DD-MM-YYYY',
        day: dd,
        weekday: { en: 'Tuesday' },
        month: { number: 12, en: 'December' },
        year: '2026',
        designation: { abbreviated: 'AD', expanded: 'Anno Domini' },
        holidays: [],
      },
    },
    meta: {
      latitude: 30.0444,
      longitude: 31.2357,
      timezone: 'Africa/Cairo',
      method: { id: 5, name: 'Egyptian General Authority of Survey' },
      latitudeAdjustmentMethod: 'ANGLE_BASED',
      midnightMode: 'STANDARD',
      school: 'STANDARD',
      offset: {},
    },
  };
}

/** Full-month Aladhan calendarByCity payload (every day = reference day). */
export function aladhanCalendarPayload() {
  return {
    code: 200,
    status: 'OK',
    data: Array.from({ length: 31 }, (_, i) => aladhanDay(i + 1)),
  };
}

/**
 * Single-day Aladhan timingsByCity payload — timings WITHOUT the "(EET)"
 * suffix, exactly as the real endpoint returns (unlike the calendar).
 */
export function aladhanTimingsPayload() {
  const day = aladhanDay(8);
  const plain: Record<string, string> = {};
  for (const [key, value] of Object.entries(day.timings)) {
    plain[key] = value.replace(' (EET)', '');
  }
  return { code: 200, status: 'OK', data: { ...day, timings: plain } };
}

export function openMeteoPayload(temperature = REFERENCE_WEATHER_CELSIUS) {
  return {
    latitude: 30.0444,
    longitude: 31.2357,
    generationtime_ms: 0.1,
    utc_offset_seconds: 7200,
    timezone: 'Africa/Cairo',
    current_units: { time: 'iso8601', temperature_2m: '°C', wind_speed_10m: 'km/h' },
    current: {
      time: '2026-12-08T12:00',
      temperature_2m: temperature,
      wind_speed_10m: 12,
    },
  };
}

export function mp3quranRadiosPayload() {
  return {
    radios: [
      {
        id: 157,
        name: 'إذاعة القرآن الكريم من القاهرة',
        url: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
        img: '',
      },
      { id: 1, name: 'Quran Radio Test 1', url: 'https://example.com/radio1.mp3', img: '' },
      { id: 2, name: 'Quran Radio Test 2', url: 'https://example.com/radio2.mp3', img: '' },
    ],
  };
}
