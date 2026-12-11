// Films (Quran stories): the picker is a <select> labelled "اختر القصة"
// with the 44 stories; choosing one loads a <video> (archive.org URL).
// A video load failure shows a visible message (role=alert) instead of
// a dead player (old static fix, kept in FilmPlayer).

import { expect, test } from './helpers/fixtures';
import { sel } from './helpers/selectors';
import { expectNoAxeViolations } from './helpers/a11y';

test.describe('films — Quran stories', () => {
  test('stories picker renders with all 44 stories', async ({ page, gotoApp }) => {
    await gotoApp('films');
    const select = sel.filmsSelect(page);
    await expect(select).toBeVisible();
    const options = await select.locator('option').count();
    expect(options).toBe(45); // 44 stories + disabled placeholder
  });

  test('choosing a story loads its video', async ({ page, gotoApp }) => {
    await gotoApp('films');
    await sel.filmsSelect(page).selectOption({ index: 1 });
    const video = sel.filmVideo(page);
    await expect(video).toBeVisible();
    await expect(video).toHaveAttribute('src', /\.mp4$/);
  });

  test('video load failure shows an error message', async ({ page, gotoApp }) => {
    await gotoApp('films');
    // Break every archive.org video request (registered after the mocks,
    // so this 404 handler wins over the WAV mock in helpers/mocks.ts).
    await page.route('**/*.archive.org/**', (route) =>
      route.fulfill({ status: 404, body: 'Not found' }),
    );
    await sel.filmsSelect(page).selectOption({ index: 1 });
    await expect(sel.filmError(page)).toBeVisible({ timeout: 15_000 });
  });

  test('axe: zero violations on the films page', async ({ page, gotoApp }) => {
    await gotoApp('films');
    await expect(sel.filmsSelect(page)).toBeVisible();
    await expectNoAxeViolations(page);
  });
});
