// axe accessibility assertions (rule 10 §4, rule 03 §7).
// Zero violations is the gate on every E2E page.

import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export async function expectNoAxeViolations(
  page: Page,
  opts: { exclude?: string[]; tags?: string[] } = {},
): Promise<void> {
  const builder = new AxeBuilder({ page }).withTags(
    opts.tags ?? ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
  );
  for (const selector of opts.exclude ?? []) {
    builder.exclude(selector);
  }
  const results = await builder.analyze();
  expect(
    results.violations,
    `axe violations:\n${results.violations
      .map((v) => `- ${v.id} (${v.impact}): ${v.nodes.length} node(s) — ${v.help}`)
      .join('\n')}`,
  ).toEqual([]);
}

/** True when the page has no horizontal overflow (rule 03 §9: none at >= 320px). */
export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      innerWidth: window.innerWidth,
    };
  });
  expect(
    overflow.scrollWidth,
    `horizontal overflow: scrollWidth ${overflow.scrollWidth} > clientWidth ${overflow.clientWidth}`,
  ).toBeLessThanOrEqual(overflow.clientWidth);
}
