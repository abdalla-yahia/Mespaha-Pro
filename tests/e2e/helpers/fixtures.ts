// Shared fixtures: every test starts with external APIs mocked and the
// app opened in the project's locale (ar-EG / en-US from the Playwright
// project).
//
// LOCALE — RESOLVED 2026-12-08 (integration round): the app now HAS a
// runtime language switch. `src/shared/i18n/index.ts` honours `?lang=ar|en`
// first, then localStorage (`mespaha:lang`, plus the legacy keys below),
// then Arabic; the Header `LanguageSwitcher` calls `changeLanguage`,
// which persists the choice and fires `languageChanged`; every module
// component follows it via `useLocale()` (see src/shared/i18n), so the
// ar/en projects now genuinely differ in app language, `dir` and `lang`.
// `gotoLocalized` below already sends (a)+(b), so no test change was
// needed for the locale plumbing — only specs that hardcoded Arabic
// headings (smoke.spec.ts) were made locale-aware via STR regexes.

import { test as base, expect, type Page } from '@playwright/test';
import { mockExternalApis, type MockOptions } from './mocks';
import { ROUTES, type RouteName } from './routes';

export type Locale = 'ar' | 'en';

export function localeOfProject(projectName: string): Locale {
  return projectName.endsWith('-en') ? 'en' : 'ar';
}

/** Navigate to a route with the locale applied. Call after mocks are installed. */
export async function gotoLocalized(
  page: Page,
  route: RouteName | string,
  locale: Locale,
): Promise<void> {
  const path = route.startsWith('/') ? route : ROUTES[route as RouteName];
  await page.addInitScript((lang: string) => {
    for (const key of ['locale', 'lang', 'i18n-locale', 'language', 'mespaha-locale']) {
      try {
        window.localStorage.setItem(key, lang);
      } catch {
        // Storage may be unavailable; the query param still applies.
      }
    }
  }, locale);
  const sep = path.includes('?') ? '&' : '?';
  await page.goto(`${path}${sep}lang=${locale}`, { waitUntil: 'domcontentloaded' });
  // Let the app's first paint + mocked fetches settle.
  await page.waitForLoadState('networkidle');
}

export interface AppFixtures {
  locale: Locale;
  /** Open a route with mocks installed (default: all APIs ok). */
  gotoApp: (route: RouteName | string, mocks?: MockOptions) => Promise<void>;
}

export const test = base.extend<AppFixtures>({
  // no-empty-pattern معطَّلة هنا بمبرر موثّق: Playwright يشترط أن يكون
  // الوسيط الأول object destructuring pattern، وهذا الـ fixture لا يعتمد
  // على أي fixture (يقرأ اسم المشروع من testInfo فقط) فـ `{}` هي الصيغة
  // الوحيدة المقبولة — والبديل (تفكيك fixture غير مستخدم) كان سيُنشئ
  // صفحة متصفح زائدة لكل اختبار.
  // eslint-disable-next-line no-empty-pattern
  locale: async ({}, run, testInfo) => {
    await run(localeOfProject(testInfo.project.name));
  },
  gotoApp: async ({ page, locale }, run) => {
    const gotoApp = async (route: RouteName | string, mocks: MockOptions = {}) => {
      await mockExternalApis(page, mocks);
      await gotoLocalized(page, route, locale);
    };
    await run(gotoApp);
  },
});

export { expect };
