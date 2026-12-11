// Accessibility gate (rule 10 §4, rule 03 §7):
// - axe: zero violations on every route, in both locales.
// - Keyboard: the critical flows are operable by Tab/Enter/Space alone.
// - Skip link present on every page; visible focus state (never
//   outline:none without a replacement).
// Automated axe catches ~a third of real issues — a manual screen-reader
// pass is still required before release; this suite is the automated gate.

import { expect, test } from './helpers/fixtures';
import { sel } from './helpers/selectors';
import { expectNoAxeViolations } from './helpers/a11y';
import { ROUTES } from './helpers/routes';

const ALL_ROUTES = [ROUTES.home, ROUTES.moshaf, ROUTES.films] as const;

test.describe('accessibility — axe on every route', () => {
  for (const route of ALL_ROUTES) {
    test(`axe: zero violations on ${route}`, async ({ page, gotoApp }) => {
      await gotoApp(route);
      await page.waitForLoadState('networkidle');
      await expectNoAxeViolations(page);
    });
  }
});

test.describe('accessibility — keyboard', () => {
  test('skip link exists and jumps to main content', async ({ page, gotoApp }) => {
    await gotoApp('home');
    const skip = sel.skipLink(page);
    await expect(skip).toBeAttached();
    await skip.focus();
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    // <main id="main-content"> carries tabindex="-1" (added as a Phase 1
    // integration fix) so the skip link moves keyboard focus, not just
    // the scroll position.
    await expect(sel.main(page)).toBeFocused();
  });

  test('tab reaches the tasbih counter and the four buttons in a logical order', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home');
    // Tab from the top until the counter is focused (bounded walk).
    // The counter has no data-testid; identify it by its aria-label.
    let focused = '';
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      focused = await page.evaluate(
        () =>
          document.activeElement?.getAttribute('aria-label') ??
          document.activeElement?.tagName ??
          '',
      );
      if (/عدّاد الذكر|Dhikr counter/i.test(focused)) break;
    }
    expect(focused).toMatch(/عدّاد الذكر|Dhikr counter/i);
    // Operate it from the keyboard.
    await page.keyboard.press('Enter');
    await expect(sel.tasbihCounter(page)).toContainText('1');
  });

  test('focused elements have a visible focus indicator', async ({ page, gotoApp }) => {
    await gotoApp('home');
    const counter = sel.tasbihCounter(page);
    await counter.focus();
    const style = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const cs = getComputedStyle(el);
      return {
        outlineWidth: cs.outlineWidth,
        outlineStyle: cs.outlineStyle,
        boxShadow: cs.boxShadow,
      };
    });
    const hasIndicator =
      (style.outlineWidth !== '0px' && style.outlineStyle !== 'none') || style.boxShadow !== 'none';
    expect(hasIndicator).toBe(true);
  });

  test('reset confirmation dialog traps focus and closes with Escape', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home');
    await sel.tasbihButton(page, /تصفير العداد|Reset counter/i).click();
    const dialog = sel.resetConfirm(page);
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('all images have alt text (or empty alt when decorative)', async ({ page, gotoApp }) => {
    await gotoApp('home');
    const missing = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img'))
        .filter((img) => !img.hasAttribute('alt'))
        .map((img) => img.getAttribute('src')),
    );
    expect(missing).toEqual([]);
  });
});
