// Home flow: prayer times (mocked Aladhan), Hijri date, weather, clock,
// next-prayer countdown — plus the failure path (503 -> error banner +
// dashes, never NaN/undefined). Runs in ar/RTL and en/LTR, mobile +
// desktop (projects in playwright.config.ts).
// Reference values: Fajr 05:06, Sunrise 06:39, Dhuhr 11:47, Asr 14:37,
// Maghrib 16:55, Isha 18:18; Hijri 28-06-1448; weather 17.5 C.

import { expect, test } from './helpers/fixtures';
import { sel } from './helpers/selectors';
import { expectNoAxeViolations } from './helpers/a11y';
import { STR } from './helpers/strings';

test.describe('home — prayer times, weather, clock', () => {
  test('shows the mocked prayer times as real numbers (never NaN/undefined)', async ({
    page,
    gotoApp,
    locale,
  }) => {
    await gotoApp('home');
    await expect(sel.prayerTimes(page)).toBeVisible();

    // Each prayer row shows its reference time (24-hour, as in the mockup).
    await expect(sel.prayerRow(page, STR.prayer.fajr)).toContainText('05:06');
    await expect(sel.prayerRow(page, STR.prayer.sunrise)).toContainText('06:39');
    await expect(sel.prayerRow(page, STR.prayer.dhuhr)).toContainText('11:47');
    await expect(sel.prayerRow(page, STR.prayer.asr)).toContainText('14:37');
    await expect(sel.prayerRow(page, STR.prayer.maghrib)).toContainText('16:55');
    await expect(sel.prayerRow(page, STR.prayer.isha)).toContainText('18:18');

    // No NaN / undefined anywhere in the visible page text.
    const bodyText = (await page.locator('body').innerText()).toLowerCase();
    expect(bodyText).not.toContain('nan');
    expect(bodyText).not.toContain('undefined');

    // Direction matches the locale.
    await expect(page.locator('html')).toHaveAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
    await expect(page.locator('html')).toHaveAttribute('lang', locale === 'ar' ? 'ar' : 'en');
  });

  test('shows the correct Hijri day (28, not 29 — the old off-by-one)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home');
    await expect(sel.hijriDate(page)).toBeVisible();
    await expect(sel.hijriDate(page)).toContainText('28');
    await expect(sel.hijriDate(page)).toContainText('1448');
  });

  test('shows the weather temperature from Open-Meteo', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await expect(sel.weather(page)).toBeVisible();
    // 17.5 C rounds/displays as 17 or 18 depending on the component.
    await expect(sel.weather(page)).toContainText(/17|18/);
  });

  test('hides the weather widget when the weather request fails', async ({ page, gotoApp }) => {
    await gotoApp('home', { weather: 'fail' });
    await expect(sel.weather(page)).toBeHidden();
    const bodyText = (await page.locator('body').innerText()).toLowerCase();
    expect(bodyText).not.toContain('undefined');
  });

  test('prayer-times failure shows an error banner and a retry button, never NaN', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home', { prayerTimes: 'fail' });
    // The React error branch renders title + error + retry only (no rows,
    // no Hijri line) — the requirement is a visible error, never NaN.
    await expect(sel.prayerError(page)).toBeVisible();
    await expect(sel.prayerRetry(page)).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: STR.prayer.fajr })).toHaveCount(0);
    const bodyText = (await page.locator('body').innerText()).toLowerCase();
    expect(bodyText).not.toContain('nan');
    expect(bodyText).not.toContain('undefined');
  });

  test('shows the prayer times via the single-day fallback when the month calendar fails', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home', { prayerTimes: 'fallback' });
    await expect(sel.prayerTimes(page)).toBeVisible();
    await expect(sel.prayerRow(page, STR.prayer.fajr)).toContainText('05:06');
    await expect(sel.prayerRow(page, STR.prayer.dhuhr)).toContainText('11:47');
    await expect(sel.prayerRow(page, STR.prayer.isha)).toContainText('18:18');
    await expect(sel.hijriDate(page)).toContainText('28');
  });

  test('clock is visible and ticks', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await expect(sel.clock(page)).toBeVisible();
    const first = await sel.clock(page).innerText();
    await page.waitForTimeout(2100);
    const second = await sel.clock(page).innerText();
    expect(second).not.toEqual(first);
  });

  test('next-prayer countdown is shown once times load', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await expect(sel.nextPrayer(page)).toBeVisible();
    const text = await sel.nextPrayer(page).innerText();
    expect(text).not.toMatch(/NaN/i);
    expect(text.trim().length).toBeGreaterThan(0);
  });

  test('axe: zero violations on the home page', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await expect(sel.prayerTimes(page)).toBeVisible();
    await expectNoAxeViolations(page);
  });
});
