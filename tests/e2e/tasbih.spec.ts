// Tasbih flow: count, save, restore, start a fresh dhikr, reset with
// confirmation. The four buttons (old static site, verified behaviour):
//   حفظ (save) — adds the live count to the saved count for the current dhikr
//   استرجاع (restore) — puts the saved count back on the counter, no reload
//   الذكر (new dhikr) — zeroes the display only, saved count untouched
//   تصفير العداد (reset) — asks for confirmation, then zeroes + clears saved
// Persistence is localStorage; the label shows `الذكر = N` (saved count)
// while the big circle shows the live count (existing design, kept).

import { expect, test } from './helpers/fixtures';
import { sel } from './helpers/selectors';
import { expectNoAxeViolations } from './helpers/a11y';
import { STR } from './helpers/strings';
import type { Page } from '@playwright/test';

async function count(page: Page, n: number) {
  const counter = sel.tasbihCounter(page);
  for (let i = 0; i < n; i++) {
    await counter.click();
  }
}

test.describe('tasbih — counter, save, restore, reset', () => {
  test.beforeEach(async ({ page }) => {
    // Fresh storage for every test — cleared once, BEFORE navigation.
    // (An addInitScript clear would also wipe storage on page.reload(),
    // breaking the reload-persistence test below.)
    await page.goto('about:blank');
    await page.evaluate(() => window.localStorage.clear());
  });

  test('tapping the counter increments it', async ({ page, gotoApp }) => {
    await gotoApp('home');
    const counter = sel.tasbihCounter(page);
    await expect(counter).toBeVisible();
    await expect(counter).toContainText('0');
    await counter.click();
    await counter.click();
    await counter.click();
    await expect(counter).toContainText('3');
  });

  test('counter works from the keyboard (Enter / Space)', async ({ page, gotoApp }) => {
    await gotoApp('home');
    const counter = sel.tasbihCounter(page);
    await counter.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await expect(counter).toContainText('2');
  });

  test('save then restore returns the saved count', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await count(page, 42);
    await sel.tasbihButton(page, STR.tasbih.save).click();
    // Fresh dhikr zeroes the display but keeps the saved 42.
    await sel.tasbihButton(page, STR.tasbih.newDhikr).click();
    await expect(sel.tasbihCounter(page)).toContainText('0');
    await sel.tasbihButton(page, STR.tasbih.restore).click();
    await expect(sel.tasbihCounter(page)).toContainText('42');
  });

  test('save accumulates on top of the saved count', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await count(page, 42);
    await sel.tasbihButton(page, STR.tasbih.save).click();
    await sel.tasbihButton(page, STR.tasbih.newDhikr).click();
    await count(page, 3);
    await sel.tasbihButton(page, STR.tasbih.save).click();
    await sel.tasbihButton(page, STR.tasbih.newDhikr).click();
    await sel.tasbihButton(page, STR.tasbih.restore).click();
    await expect(sel.tasbihCounter(page)).toContainText('45');
  });

  test('restore with nothing saved keeps the counter and shows a message', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home');
    await sel.tasbihButton(page, STR.tasbih.restore).click();
    await expect(sel.tasbihCounter(page)).toContainText('0');
    await expect(page.getByText(STR.tasbih.noSaved)).toBeVisible();
  });

  test('new dhikr zeroes the display without touching the saved count', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home');
    await count(page, 42);
    await sel.tasbihButton(page, STR.tasbih.save).click();
    await sel.tasbihButton(page, STR.tasbih.newDhikr).click();
    await expect(sel.tasbihCounter(page)).toContainText('0');
    // Saved 42 is still there to restore.
    await sel.tasbihButton(page, STR.tasbih.restore).click();
    await expect(sel.tasbihCounter(page)).toContainText('42');
  });

  test('reset asks for confirmation, then zeroes and clears the saved count', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home');
    await count(page, 5);
    await sel.tasbihButton(page, STR.tasbih.save).click();
    await sel.tasbihButton(page, STR.tasbih.reset).click();
    await expect(sel.resetConfirm(page)).toBeVisible();
    // Cancelling keeps everything.
    await sel.tasbihButton(page, STR.tasbih.confirmResetNo).click();
    await expect(sel.tasbihCounter(page)).toContainText('5');
    // Confirming zeroes the display AND clears the saved count.
    await sel.tasbihButton(page, STR.tasbih.reset).click();
    await sel.tasbihButton(page, STR.tasbih.confirmResetYes).click();
    await expect(sel.tasbihCounter(page)).toContainText('0');
    await sel.tasbihButton(page, STR.tasbih.restore).click();
    await expect(page.getByText(STR.tasbih.noSaved)).toBeVisible();
  });

  test('count survives a reload after save', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await count(page, 7);
    await sel.tasbihButton(page, STR.tasbih.save).click();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await sel.tasbihButton(page, STR.tasbih.restore).click();
    await expect(sel.tasbihCounter(page)).toContainText('7');
  });

  test('reset does not wipe saved sites or radio volume (old localStorage.clear bug)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home');
    // Seed unrelated keys the app must preserve.
    await page.evaluate(() => {
      window.localStorage.setItem(
        'Sitees_added',
        JSON.stringify([{ id: 'seed', name: 'x', url: 'https://example.com' }]),
      );
      window.localStorage.setItem('volume_audio', '0.5');
    });
    await count(page, 3);
    await sel.tasbihButton(page, STR.tasbih.save).click();
    await sel.tasbihButton(page, STR.tasbih.reset).click();
    await sel.tasbihButton(page, STR.tasbih.confirmResetYes).click();
    const kept = await page.evaluate(() => ({
      sites: window.localStorage.getItem('Sitees_added'),
      volume: window.localStorage.getItem('volume_audio'),
    }));
    expect(kept.sites).toBeTruthy();
    expect(kept.volume).toBe('0.5');
  });

  test('axe: zero violations on the tasbih area', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await expect(sel.tasbihCounter(page)).toBeVisible();
    await expectNoAxeViolations(page);
  });
});
