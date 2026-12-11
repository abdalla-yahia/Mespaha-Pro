// Harness self-test (temporary — validates the Phase 1 setup itself,
// not the app). Run with a throwaway config that has no webServer:
//   npx playwright test --config tests/e2e/harness.config.ts tests/e2e/harness-smoke.spec.ts
// Delete this file once the real app specs run green in Phase 2.

import { expect, test } from './helpers/fixtures';
import { mockExternalApis } from './helpers/mocks';
import { aladhanCalendarPayload, openMeteoPayload } from './helpers/mock-data';
import { expectNoAxeViolations } from './helpers/a11y';
import { silentWavBuffer } from './helpers/wav';

test.describe('harness self-test', () => {
  test('route interception returns the mocked Aladhan + Open-Meteo payloads', async ({ page }) => {
    await mockExternalApis(page);
    await page.setContent('<html><body>harness</body></html>');
    const result = await page.evaluate(async () => {
      const a = await (
        await fetch(
          'https://api.aladhan.com/v1/calendarByCity/2026/12?city=Cairo&country=Egypt&method=5',
        )
      ).json();
      const w = await (
        await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=30.0444&longitude=31.2357&current=temperature_2m',
        )
      ).json();
      return {
        fajr: a.data[0].timings.Fajr,
        hijriDay: a.data[0].date.hijri.day,
        temp: w.current.temperature_2m,
      };
    });
    expect(result.fajr).toContain('05:06');
    expect(result.hijriDay).toBe('28');
    expect(result.temp).toBe(17.5);
  });

  test('failure mocks return 503 / abort as configured', async ({ page }) => {
    await mockExternalApis(page, { prayerTimes: 'fail', weather: 'fail' });
    await page.setContent('<html><body>harness</body></html>');
    const status = await page.evaluate(async () => {
      const res = await fetch('https://api.aladhan.com/v1/calendarByCity/2026/12');
      return res.status;
    });
    expect(status).toBe(503);
    const weatherFailed = await page.evaluate(async () => {
      try {
        await fetch('https://api.open-meteo.com/v1/forecast');
        return false;
      } catch {
        return true;
      }
    });
    expect(weatherFailed).toBe(true);
  });

  test('mock payload builders are self-consistent', async () => {
    const cal = aladhanCalendarPayload();
    expect(cal.code).toBe(200);
    expect(cal.data).toHaveLength(31);
    expect(cal.data[0].timings.Dhuhr).toContain('11:47');
    expect(cal.data[0].date.hijri.day).toBe('28');
    expect(openMeteoPayload().current.temperature_2m).toBe(17.5);
  });

  test('silent WAV is a valid WAV header', async () => {
    const buf = silentWavBuffer();
    expect(buf.toString('ascii', 0, 4)).toBe('RIFF');
    expect(buf.toString('ascii', 8, 12)).toBe('WAVE');
    expect(buf.length).toBeGreaterThan(44);
  });

  test('axe runs clean on a minimal accessible page', async ({ page }) => {
    await page.setContent(
      '<html lang="ar" dir="rtl"><head><title>harness</title></head><body><main><h1>اختبار</h1><button>حفظ</button></main></body></html>',
    );
    await expectNoAxeViolations(page);
  });
});
