// Sites drawer: add a site (name + link), see it in the drawer and in
// localStorage, link normalisation (https:// added when missing).
// Real UI (read 2026-12-08): a fixed 48x48 toggle button
// (aria-label "فتح درج المواقع") opens <aside id="sites-drawer">; the
// add button "إضافة موقع" lives INSIDE the drawer, so tests must open
// the drawer first. Form labels are "اسم الموقع" / "رابط الموقع",
// submit "إضافة". Storage key is the legacy `Sitees_added`.
// The old static bug: the site name was used as a class name, so any
// name with a space threw a DOMException; and the add-site button was
// hidden with display:none. Both must stay fixed.

import { expect, test } from './helpers/fixtures';
import { sel } from './helpers/selectors';
import { expectNoAxeViolations } from './helpers/a11y';
import { STR } from './helpers/strings';
import type { Page } from '@playwright/test';

async function openDrawer(page: Page) {
  await sel.sitesDrawerToggle(page).click();
  await expect(sel.sitesDrawer(page)).toBeVisible();
}

test.describe('sites — add a site', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('about:blank');
    await page.evaluate(() => window.localStorage.clear());
  });

  test('drawer toggle opens the drawer and the add-site button opens the form', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home');
    await openDrawer(page);
    const addBtn = sel.addSiteButton(page);
    await expect(addBtn).toBeVisible();
    await addBtn.click();
    await expect(sel.siteNameInput(page)).toBeVisible();
  });

  test('adding a site shows it in the drawer and persists it', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await openDrawer(page);
    await sel.addSiteButton(page).click();
    await sel.siteNameInput(page).fill('موقع اختبار');
    await sel.siteLinkInput(page).fill('https://example.com/test');
    await page.getByRole('button', { name: STR.sites.add }).click();
    await expect(sel.sitesDrawer(page)).toContainText('موقع اختبار');
    const stored = await page.evaluate(() => window.localStorage.getItem('Sitees_added'));
    expect(stored ?? '').toContain('موقع اختبار');
  });

  test('a site name with spaces does not break the page', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await openDrawer(page);
    await sel.addSiteButton(page).click();
    await sel.siteNameInput(page).fill('اسم فيه مسافات كتير');
    await sel.siteLinkInput(page).fill('example.com');
    await page.getByRole('button', { name: STR.sites.add }).click();
    await expect(sel.sitesDrawer(page)).toContainText('اسم فيه مسافات كتير');
    // No crash: the counter still works.
    await expect(sel.tasbihCounter(page)).toBeVisible();
  });

  test('a link without a protocol is normalised to https://', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await openDrawer(page);
    await sel.addSiteButton(page).click();
    await sel.siteNameInput(page).fill('بدون بروتوكول');
    await sel.siteLinkInput(page).fill('example.com');
    await page.getByRole('button', { name: STR.sites.add }).click();
    const href = await sel
      .sitesDrawer(page)
      .locator('a', { hasText: 'بدون بروتوكول' })
      .first()
      .getAttribute('href');
    expect(href ?? '').toMatch(/^https:\/\//);
  });

  test('axe: zero violations on the sites drawer', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await openDrawer(page);
    await expectNoAxeViolations(page);
  });
});
