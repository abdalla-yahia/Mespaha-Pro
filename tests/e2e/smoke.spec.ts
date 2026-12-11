// Smoke test — adapted from the scaffold agent's e2e/home.spec.ts
// (kept, with API mocks added so it never depends on real network).
// Home loads without console/page errors; routes render their headings;
// an unknown route shows the 404 page.

import { expect, test } from './helpers/fixtures';
import { sel } from './helpers/selectors';
import { STR } from './helpers/strings';

test.describe('smoke', () => {
  test('home page loads without console errors', async ({ page, gotoApp }) => {
    const consoleErrors: Array<string> = [];
    const pageErrors: Array<string> = [];
    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });
    page.on('pageerror', (error) => {
      pageErrors.push(error.message);
    });

    await gotoApp('home');
    // No H1 on the home page (mockup): the brand lives in the header.
    await expect(page.getByRole('link', { name: STR.home.title }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: STR.prayer.title })).toBeVisible();
    await expect(sel.prayerTimes(page)).toBeVisible();

    expect(pageErrors, `page errors: ${pageErrors.join('\n')}`).toEqual([]);
    expect(consoleErrors, `console errors: ${consoleErrors.join('\n')}`).toEqual([]);
  });

  test('moshaf and films routes render', async ({ page, gotoApp }) => {
    await gotoApp('moshaf');
    await expect(page.getByRole('heading', { name: STR.moshaf.title })).toBeVisible();

    await gotoApp('films');
    // Page h1 is the films title (nav label differs: "الأفلام"/"Films").
    await expect(page.getByRole('heading', { name: STR.films.title })).toBeVisible();

    await gotoApp('/no-such-page');
    await expect(page.getByRole('heading', { name: STR.notFound.title })).toBeVisible();
  });
});
