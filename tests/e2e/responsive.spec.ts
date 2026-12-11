// Responsive gate (rule 03 §9, rule 09):
// - No horizontal scrolling at any width >= 320px.
// - No overlap of the prayer-times column and neighbouring content.
// - Touch targets >= 44x44px on mobile.
// Viewports: 360 / 768 / 1024 / 1440 (the sizes the static-site review
// verified). Runs on home + moshaf + films.

import { expect, test } from './helpers/fixtures';
import { sel } from './helpers/selectors';
import { expectNoHorizontalOverflow } from './helpers/a11y';
import { ROUTES } from './helpers/routes';

const VIEWPORTS = [
  { width: 360, height: 800, label: '360 mobile' },
  { width: 768, height: 1024, label: '768 tablet' },
  { width: 1024, height: 768, label: '1024 laptop' },
  { width: 1440, height: 900, label: '1440 desktop' },
] as const;

const PAGES = [ROUTES.home, ROUTES.moshaf, ROUTES.films] as const;

test.describe('responsive — no horizontal overflow', () => {
  for (const vp of VIEWPORTS) {
    for (const route of PAGES) {
      test(`${vp.label}: ${route} has no horizontal overflow`, async ({ page, gotoApp }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await gotoApp(route);
        await expectNoHorizontalOverflow(page);
      });
    }
  }
});

test.describe('responsive — layout integrity', () => {
  test('360px: prayer-times column does not overlap neighbouring content', async ({
    page,
    gotoApp,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await gotoApp('home');
    const overlap = await page.evaluate(() => {
      const times = document.querySelector('section[aria-label="مواقيت الصلاة"]');
      if (!times) return { found: false };
      const r = times.getBoundingClientRect();
      // Nothing else may intersect the prayer-times box. Fixed/sticky
      // overlays (sites toggle, fixed audio bar) are excluded by design.
      const els = Array.from(document.querySelectorAll('body *')).filter((el) => {
        if (el === times || times.contains(el) || el.contains(times)) return false;
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed' || cs.position === 'sticky') return false;
        const b = el.getBoundingClientRect();
        if (b.width === 0 || b.height === 0) return false;
        const xOverlap = Math.max(0, Math.min(r.right, b.right) - Math.max(r.left, b.left));
        const yOverlap = Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top));
        return xOverlap > 4 && yOverlap > 4;
      });
      return {
        found: true,
        overlapping: els.slice(0, 3).map((el) => el.className?.toString() ?? el.tagName),
      };
    });
    expect(overlap.found).toBe(true);
    expect(overlap.overlapping ?? []).toEqual([]);
  });

  test('360px: tasbih counter fits the viewport and stays tappable', async ({ page, gotoApp }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await gotoApp('home');
    const box = await sel.tasbihCounter(page).boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeLessThanOrEqual(360);
    expect(box!.x).toBeGreaterThanOrEqual(0);
    await sel.tasbihCounter(page).click();
    await expect(sel.tasbihCounter(page)).toContainText('1');
  });

  test('360px: main buttons meet the 44px touch-target minimum', async ({ page, gotoApp }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await gotoApp('home');
    const small = await page.evaluate(() => {
      const bad: string[] = [];
      for (const btn of Array.from(document.querySelectorAll('button'))) {
        const r = btn.getBoundingClientRect();
        const visible =
          r.width > 0 && r.height > 0 && getComputedStyle(btn).visibility !== 'hidden';
        if (visible && (r.width < 44 || r.height < 44)) {
          bad.push(
            `${btn.textContent?.trim().slice(0, 30)} ${Math.round(r.width)}x${Math.round(r.height)}`,
          );
        }
      }
      return bad;
    });
    expect(small).toEqual([]);
  });

  test('1440px: home layout has no overflow after interactions', async ({ page, gotoApp }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await gotoApp('home');
    await sel.tasbihCounter(page).click();
    await sel.sitesDrawerToggle(page).click();
    await sel.addSiteButton(page).click();
    await expectNoHorizontalOverflow(page);
  });
});
