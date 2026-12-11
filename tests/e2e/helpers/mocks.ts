// Route interception for every external API the app calls.
// The sandbox browser has no external internet, so E2E must be fully
// deterministic: mocked responses, fixed clock where it matters, no
// real network. Uses Playwright route interception (rule 10 allows
// MSW *or* route interception for E2E).

import type { Page, Route } from '@playwright/test';
import {
  aladhanCalendarPayload,
  aladhanTimingsPayload,
  mp3quranRadiosPayload,
  openMeteoPayload,
} from './mock-data';
import { silentWavBuffer } from './wav';

export interface MockOptions {
  /**
   * 'ok' (default) or 'fail': 503 for prayer times, network-style failure for weather.
   * 'fallback': the month calendar fails (503) but the single-day
   * timingsByCity endpoint succeeds — the app must still show the times.
   */
  prayerTimes?: 'ok' | 'fail' | 'fallback';
  weather?: 'ok' | 'fail';
  radios?: 'ok' | 'fail';
  /** Audio streams: 'ok' serves a tiny valid WAV; 'fail' returns 404. */
  audio?: 'ok' | 'fail';
}

const ALADHAN = '**/api.aladhan.com/**';
const OPEN_METEO = '**/api.open-meteo.com/**';
const MP3QURAN = '**/mp3quran.net/api/**';
const RADIOJAR = '**/stream.radiojar.com/**';
const ARCHIVE_AUDIO = '**/archive.org/download/**';
// Menshawy files live on ia600708.us.archive.org, films on
// dn720402.ca.archive.org — any archive.org sub-domain is audio/video.
const ARCHIVE_ANY = '**/*.archive.org/**';
const EXAMPLE_AUDIO = '**/example.com/*.mp3';
// Static third-party resources the page loads (not APIs): Google Fonts
// (index.html) and the Google CSE embed (GoogleSearch). Neither is an API,
// so in the sandbox (no external internet) both fail with
// ERR_TUNNEL_CONNECTION_FAILED and trip the smoke test's "no console
// errors" gate. Fulfil them empty — the app falls back to system fonts
// and an empty search container by design (see GoogleSearch).
const GOOGLE_FONTS = '**/fonts.googleapis.com/**';
const GOOGLE_FONTS_STATIC = '**/fonts.gstatic.com/**';
const GOOGLE_CSE = '**/cse.google.com/**';

/** Install all external-API mocks on the page. Call before goto(). */
export async function mockExternalApis(page: Page, opts: MockOptions = {}): Promise<void> {
  const { prayerTimes = 'ok', weather = 'ok', radios = 'ok', audio = 'ok' } = opts;

  await page.route(ALADHAN, async (route: Route) => {
    if (prayerTimes === 'fail') {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: '{"code":503,"status":"Geocoding is temporarily unavailable"}',
      });
    } else if (prayerTimes === 'fallback' && route.request().url().includes('timingsByCity')) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(aladhanTimingsPayload()),
      });
    } else if (prayerTimes === 'fallback') {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: '{"code":503,"status":"Geocoding is temporarily unavailable"}',
      });
    } else {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(aladhanCalendarPayload()),
      });
    }
  });

  await page.route(OPEN_METEO, async (route: Route) => {
    if (weather === 'fail') {
      await route.abort('failed');
    } else {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(openMeteoPayload()),
      });
    }
  });

  await page.route(MP3QURAN, async (route: Route) => {
    if (radios === 'fail') {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: '{"error":"radio service unavailable"}',
      });
    } else {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mp3quranRadiosPayload()),
      });
    }
  });

  const audioHandler = async (route: Route) => {
    if (audio === 'fail') {
      await route.fulfill({ status: 404, body: 'Not found' });
    } else {
      await route.fulfill({ status: 200, contentType: 'audio/wav', body: silentWavBuffer() });
    }
  };
  await page.route(RADIOJAR, audioHandler);
  await page.route(ARCHIVE_AUDIO, audioHandler);
  await page.route(ARCHIVE_ANY, audioHandler);
  await page.route(EXAMPLE_AUDIO, audioHandler);

  await page.route(GOOGLE_FONTS, async (route: Route) => {
    await route.fulfill({ status: 200, contentType: 'text/css', body: '' });
  });
  await page.route(GOOGLE_FONTS_STATIC, async (route: Route) => {
    await route.fulfill({ status: 200, contentType: 'font/woff2', body: '' });
  });
  await page.route(GOOGLE_CSE, async (route: Route) => {
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
  });
}

/** Remove all mocks installed by mockExternalApis (rarely needed; pages are fresh per test). */
export async function unmockExternalApis(page: Page): Promise<void> {
  for (const pattern of [
    ALADHAN,
    OPEN_METEO,
    MP3QURAN,
    RADIOJAR,
    ARCHIVE_AUDIO,
    ARCHIVE_ANY,
    EXAMPLE_AUDIO,
    GOOGLE_FONTS,
    GOOGLE_FONTS_STATIC,
    GOOGLE_CSE,
  ]) {
    await page.unroute(pattern);
  }
}
