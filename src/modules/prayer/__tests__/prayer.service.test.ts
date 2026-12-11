/** اختبارات خدمة المواقيت: رد ناجح، 503، بيانات ناقصة، والهجري بلا +1. */
import { describe, expect, it, vi } from 'vitest';
import { fetchTodayPrayer } from '../services/prayer.service';

const TIMINGS = {
  Fajr: '05:06 (EET)',
  Sunrise: '06:39 (EET)',
  Dhuhr: '11:47 (EET)',
  Asr: '14:37 (EET)',
  Maghrib: '16:55 (EET)',
  Isha: '18:18 (EET)',
  Imsak: '04:56 (EET)',
  Midnight: '23:01 (EET)',
};

function calendarResponse(timings: Record<string, string> = TIMINGS): unknown {
  return {
    code: 200,
    status: 'OK',
    data: [
      {
        timings,
        date: {
          hijri: {
            day: '28',
            month: { ar: 'جُمادى الآخرة', en: 'Jumādá al-ākhirah' },
            year: '1448',
            weekday: { ar: 'الثلاثاء', en: 'Tuesday' },
          },
          gregorian: { day: '8', month: { number: 12 }, year: '2026' },
        },
      },
    ],
  };
}

/** 8 ديسمبر 2026 — اليوم المرجعي في التقرير (فجر 05:06 … عشاء 18:18). */
const REFERENCE_NOW = new Date('2026-12-08T10:00:00+02:00');

describe('fetchTodayPrayer', () => {
  it('يعيد مواقيت اليوم الستة مطابقة للقيم المرجعية', async () => {
    const day = await fetchTodayPrayer(() => Promise.resolve(calendarResponse()), REFERENCE_NOW);
    expect(day.timings).toHaveLength(6);
    expect(day.timings.map((t) => `${t.hour24}:${String(t.minute).padStart(2, '0')}`)).toEqual([
      '5:06',
      '6:39',
      '11:47',
      '14:37',
      '16:55',
      '18:18',
    ]);
  });

  it('يعيد الهجري كما في الرد تمامًا — 28 جمادى الآخرة 1448 بلا +1', async () => {
    const day = await fetchTodayPrayer(() => Promise.resolve(calendarResponse()), REFERENCE_NOW);
    expect(day.hijri).toEqual({
      weekdayAr: 'الثلاثاء',
      weekdayEn: 'Tuesday',
      day: '28',
      monthAr: 'جُمادى الآخرة',
      monthEn: 'Jumādá al-ākhirah',
      year: '1448',
    });
  });

  it('يرمي خطأً واضحًا عند فشل الشبكة (503)', async () => {
    await expect(
      fetchTodayPrayer(() => Promise.reject(new Error('HTTP 503')), REFERENCE_NOW),
    ).rejects.toThrow('تعذّر الاتصال بخدمة مواقيت الصلاة');
  });

  it('يرمي خطأً عند كود غير 200 في التقويم والاحتياطي معًا', async () => {
    const bad = calendarResponse();
    const withCode = { ...(bad as Record<string, unknown>), code: 503 };
    await expect(fetchTodayPrayer(() => Promise.resolve(withCode), REFERENCE_NOW)).rejects.toThrow(
      'غير صالحة',
    );
  });

  it('يرمي خطأً عند بيانات ناقصة (وقت مفقود)', async () => {
    const { Fajr: _fajr, ...withoutFajr } = TIMINGS;
    await expect(
      fetchTodayPrayer(() => Promise.resolve(calendarResponse(withoutFajr)), REFERENCE_NOW),
    ).rejects.toThrow('غير صالحة');
  });

  it('يرمي خطأً عند مصفوفة أيام فارغة', async () => {
    await expect(
      fetchTodayPrayer(() => Promise.resolve({ code: 200, data: [] }), REFERENCE_NOW),
    ).rejects.toThrow('غير صالحة');
  });
});

describe('fetchTodayPrayer — احتياطي timingsByCity ليوم واحد', () => {
  /** رد يوم واحد بلا لاحقة (EET) — كما يرد timingsByCity فعلًا. */
  const TIMINGS_PLAIN = {
    Fajr: '05:06',
    Sunrise: '06:39',
    Dhuhr: '11:47',
    Asr: '14:37',
    Maghrib: '16:55',
    Isha: '18:18',
    Imsak: '04:56',
    Midnight: '23:01',
  };

  function timingsResponse(): unknown {
    const day = (calendarResponse() as { data: [Record<string, unknown>] }).data[0];
    return { code: 200, status: 'OK', data: { ...day, timings: TIMINGS_PLAIN } };
  }

  it('يعيد مواقيت اليوم عندما يفشل التقويم شبكيًا وينجح الاحتياطي', async () => {
    const fetcher = vi.fn((path: string) =>
      path.includes('timingsByCity')
        ? Promise.resolve(timingsResponse())
        : Promise.reject(new Error('HTTP 503')),
    );
    const day = await fetchTodayPrayer(fetcher, REFERENCE_NOW);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(day.timings.map((t) => `${t.hour24}:${String(t.minute).padStart(2, '0')}`)).toEqual([
      '5:06',
      '6:39',
      '11:47',
      '14:37',
      '16:55',
      '18:18',
    ]);
    expect(day.hijri.day).toBe('28');
  });

  it('يعيد مواقيت اليوم عندما يرد التقويم بكود غير 200 وينجح الاحتياطي', async () => {
    const bad = { ...(calendarResponse() as Record<string, unknown>), code: 503 };
    const fetcher = vi.fn((path: string) =>
      path.includes('timingsByCity') ? Promise.resolve(timingsResponse()) : Promise.resolve(bad),
    );
    const day = await fetchTodayPrayer(fetcher, REFERENCE_NOW);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(day.timings).toHaveLength(6);
  });

  it('يرمي خطأً واضحًا عندما يفشل التقويم والاحتياطي معًا', async () => {
    await expect(
      fetchTodayPrayer(() => Promise.reject(new Error('network down')), REFERENCE_NOW),
    ).rejects.toThrow('تعذّر الاتصال بخدمة مواقيت الصلاة');
  });
});
