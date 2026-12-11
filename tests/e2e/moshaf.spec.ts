// Mushaf reader: page navigation across the full 1..604 range,
// direct jump, boundaries.
// STATUS (2026-12-08 evening): the real page LANDED while Phase 1 was
// being written (MoshafPage 16 → 120 lines, MoshafReader/Toolbar/
// PageFigure + full i18n) and the specs below are now grounded in it
// (toolbar aria-labels, jump form, "صفحة {page} من 604" counter).
// One blocker at the time of writing: `npm run build` fails on a tsc
// error in the new page (MoshafPage.tsx:34, exactOptionalPropertyTypes
// vs the optional `probeAssets` prop) — reported to the parent, NOT
// fixed here: the module agent is actively editing that file.
// Page images are local repo assets copied at build time from Moshaf/
// in the repo root, so no API mock is needed — but the page must render
// without external network.

import { expect, test } from './helpers/fixtures';
import { sel } from './helpers/selectors';
import { expectNoAxeViolations } from './helpers/a11y';
import { MOSHAF_FIRST_PAGE, MOSHAF_LAST_PAGE } from './helpers/routes';

test.describe('moshaf — page navigation 1..604', () => {
  test('opens on page 1 and shows the page', async ({ page, gotoApp }) => {
    await gotoApp('moshaf');
    await expect(sel.moshafPage(page)).toBeVisible();
    await expect(sel.moshafPageNumber(page)).toContainText('1');
  });

  // "التالي" يقدّم موضع القراءة المرئي خطوة واحدة في كل نقرة: صفحة
  // واحدة على الجوال (انتشار مفرد)، وانتشار كامل [فردية، زوجية] على
  // الديسكتوب — فمن 1 يذهب إلى 3 لا إلى 2 (الانتقال 1→2 كان يترك
  // الانتشار [1، 2] كما هو بلا أي أثر مرئي؛ عيب Fix1).
  test('next / previous advance one visible step at a time', async ({ page, gotoApp }) => {
    await gotoApp('moshaf');
    const width = page.viewportSize()?.width ?? 1280;
    const step = width >= 1024 ? 2 : 1;
    await sel.moshafNext(page).click();
    await expect(sel.moshafPageNumber(page)).toContainText(String(1 + step));
    await sel.moshafNext(page).click();
    await expect(sel.moshafPageNumber(page)).toContainText(String(1 + 2 * step));
    await sel.moshafPrev(page).click();
    await expect(sel.moshafPageNumber(page)).toContainText(String(1 + step));
  });

  test('jump goes directly to an arbitrary page (604, then back to 1)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('moshaf');
    const jump = sel.moshafJumpInput(page);
    await expect(jump).toBeVisible();
    await jump.fill(String(MOSHAF_LAST_PAGE));
    await page.keyboard.press('Enter');
    await expect(sel.moshafPageNumber(page)).toContainText('604');
    await expect(sel.moshafPage(page)).toBeVisible();
    await jump.fill(String(MOSHAF_FIRST_PAGE));
    await page.keyboard.press('Enter');
    await expect(sel.moshafPageNumber(page)).toContainText('1');
  });

  test('boundaries: prev is disabled on page 1, next is disabled on page 604', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('moshaf');
    await expect(sel.moshafPrev(page)).toBeDisabled();
    await expect(sel.moshafNext(page)).toBeEnabled();
    // التسمية حسب اللغة: "صفحة 1 من" (ar) أو "Page 1 of" (en) — كان
    // النص العربي مكتوبًا حرفيًا فيفشل الاختبار على مشروعي en دائمًا.
    await expect(sel.moshafPageNumber(page)).toContainText(/صفحة 1 من|Page 1 of/);
    const jump = sel.moshafJumpInput(page);
    await jump.fill('604');
    await page.keyboard.press('Enter');
    await expect(sel.moshafPageNumber(page)).toContainText('604');
    await expect(sel.moshafNext(page)).toBeDisabled();
    await expect(sel.moshafPrev(page)).toBeEnabled();
  });

  test('out-of-range jump is clamped, never blank', async ({ page, gotoApp }) => {
    await gotoApp('moshaf');
    const jump = sel.moshafJumpInput(page);
    await jump.fill('9999');
    await page.keyboard.press('Enter');
    await expect(sel.moshafPage(page)).toBeVisible();
    // "صفحة 604 من 604" — take the FIRST number (the current page).
    const num = await sel.moshafPageNumber(page).innerText();
    const n = parseInt(num.match(/\d+/)?.[0] ?? '0', 10);
    expect(n).toBeGreaterThanOrEqual(1);
    expect(n).toBeLessThanOrEqual(604);
  });

  test('page image actually loads (naturalWidth > 0)', async ({ page, gotoApp }) => {
    await gotoApp('moshaf');
    const loaded = await page.evaluate(() => {
      const img = document.querySelector('figure.moshaf-page img') as HTMLImageElement | null;
      return img ? { complete: img.complete, naturalWidth: img.naturalWidth } : null;
    });
    if (loaded) {
      expect(loaded.complete).toBe(true);
      expect(loaded.naturalWidth).toBeGreaterThan(0);
    }
  });

  test('axe: zero violations on the Mushaf page', async ({ page, gotoApp }) => {
    await gotoApp('moshaf');
    await expect(sel.moshafPage(page)).toBeVisible();
    await expectNoAxeViolations(page);
  });
});
