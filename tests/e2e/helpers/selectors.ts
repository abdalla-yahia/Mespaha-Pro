// Locators, role-first (rule 10 §2: query as a user would), grounded in
// the real components (read 2026-12-08 while adapting the Phase 1 specs,
// home rebuild 2026-12-10):
//   PrayerTimesCard — <section aria-label="مواقيت الصلاة">, rows are <li>
//     with name + <time> (24-hour, e.g. "05:06"); error is role=alert
//     with a retry button. The tiles are in mockup display order
//     (fajr, maghrib, asr, dhuhr, sunrise, isha), not chronological.
//   NextPrayerHeroCard — <section aria-label="الصلاة القادمة"> with the
//     live countdown <div role=timer>; HijriHeroCard — <section
//     aria-label="التاريخ الهجري">, Hijri is <p role=status> in it.
//   WeatherWidget — <p role=status aria-label="الطقس في القاهرة">, null on error.
//   LiveClock — <p role=timer aria-label="الساعة الآن بتوقيت القاهرة"> (24-hour).
//   TasbihCounter — real <button aria-label="عدّاد الذكر، اضغط للزيادة">,
//     text is the count; the saved-count label was removed (mockup).
//   RadioSection — a virtualized station list (role=list, only the visible
//     window rendered; Cairo first), one <audio> in the section; list
//     failure is role=alert.
//   AudioSection — three reciter <button>s, one <audio> in the section,
//     failure is role=alert with a retry button.
//   SitesDrawer — fixed toggle button (aria-label فتح/إغلاق درج المواقع),
//     <aside id=sites-drawer aria-label="مواقعي">, add button "إضافة موقع";
//     AddSiteForm labels are "اسم الموقع" / "رابط الموقع", submit "إضافة".
//   FilmsPage — a <select> labelled "اختر القصة" (44 options), <video>.
//   MoshafPage — PLACEHOLDER at Phase 1 (heading + under-construction
//     text only); moshaf locators are the contract for the real page.
// The app exposes NO data-testids (checked 2026-12-08); if a locator
// fails in Phase 2, fix it here — never assert on class names in a spec.

import type { Page } from '@playwright/test';
import { STR } from './strings';

export const sel = {
  // Home / prayer times
  prayerTimes: (page: Page) => page.getByRole('region', { name: STR.prayer.title }).first(),
  prayerRow: (page: Page, name: RegExp) =>
    sel.prayerTimes(page).getByRole('listitem').filter({ hasText: name }).first(),
  hijriDate: (page: Page) =>
    page
      .getByRole('region', { name: /التاريخ الهجري|Hijri date/i })
      .getByRole('status')
      .first(),
  prayerError: (page: Page) =>
    page.getByRole('alert').filter({ hasText: STR.prayer.loadError }).first(),
  prayerRetry: (page: Page) => page.getByRole('button', { name: STR.prayer.retry }).first(),
  weather: (page: Page) => page.getByRole('status', { name: STR.weather.label }).first(),
  clock: (page: Page) => page.getByRole('timer', { name: STR.clock.label }).first(),
  nextPrayer: (page: Page) => page.getByRole('region', { name: STR.prayer.nextPrayer }).first(),

  // Tasbih
  tasbihSection: (page: Page) => page.locator('section[aria-labelledby="tasbih-title"]').first(),
  tasbihCounter: (page: Page) =>
    page.getByRole('button', { name: STR.tasbih.counterLabel }).first(),
  tasbihButton: (page: Page, name: RegExp) => page.getByRole('button', { name }).first(),
  dhikrPhrase: (page: Page, name: string | RegExp) =>
    sel.tasbihSection(page).locator('button, [role="button"]').filter({ hasText: name }).first(),
  resetConfirm: (page: Page) => page.getByRole('dialog').first(),

  // Audio & radio
  radioSection: (page: Page) =>
    page.locator('section[aria-labelledby="radio-section-title"]').first(),
  radioStationButton: (page: Page, name: RegExp) =>
    sel.radioSection(page).getByRole('button', { name }).first(),
  radioListFailed: (page: Page) =>
    page.getByRole('alert').filter({ hasText: STR.radio.listFailed }).first(),
  radioAudio: (page: Page) => sel.radioSection(page).locator('audio').first(),
  radioStatus: (page: Page) => sel.radioSection(page).getByRole('status').first(),
  audioSection: (page: Page) =>
    page.locator('section[aria-labelledby="audio-section-title"]').first(),
  recitationButton: (page: Page, name: RegExp) =>
    sel.audioSection(page).getByRole('button', { name }).first(),
  recitationAudio: (page: Page) => sel.audioSection(page).locator('audio').first(),
  audioError: (page: Page) =>
    page.getByRole('alert').filter({ hasText: STR.audio.loadError }).first(),

  // Sites drawer
  sitesDrawerToggle: (page: Page) =>
    page
      .getByRole('button', { name: STR.sites.drawerOpen })
      .or(page.getByRole('button', { name: STR.sites.drawerClose }))
      .first(),
  sitesDrawer: (page: Page) => page.locator('aside#sites-drawer').first(),
  addSiteButton: (page: Page) => page.getByRole('button', { name: STR.sites.addSite }).first(),
  addSiteForm: (page: Page) =>
    page
      .locator('form')
      .filter({ has: page.getByLabel(STR.sites.siteName) })
      .first(),
  siteNameInput: (page: Page) => page.getByLabel(STR.sites.siteName).first(),
  siteLinkInput: (page: Page) => page.getByLabel(STR.sites.siteLink).first(),

  // Mushaf — grounded in the real page (landed 2026-12-08 evening):
  // MoshafToolbar (role=toolbar) has prev/next buttons with aria-labels
  // "الصفحة السابقة"/"الصفحة التالية" (disabled at the boundaries),
  // a jump form (input#moshaf-jump + submit "اذهب"), and the page
  // counter reads "صفحة {page} من 604". PageFigure renders
  // <figure class="moshaf-page"><img alt="صفحة {page} من المصحف">.
  moshafPage: (page: Page) => page.locator('figure.moshaf-page img').first(),
  moshafPageNumber: (page: Page) => page.getByText(STR.moshaf.pageOf).first(),
  moshafJumpInput: (page: Page) => page.getByLabel(STR.moshaf.jumpLabel).first(),
  moshafJumpGo: (page: Page) => page.getByRole('button', { name: STR.moshaf.jumpGo }).first(),
  moshafNext: (page: Page) => page.getByRole('button', { name: STR.moshaf.nextPage }).first(),
  moshafPrev: (page: Page) => page.getByRole('button', { name: STR.moshaf.prevPage }).first(),

  // Films
  filmsSelect: (page: Page) => page.getByLabel(STR.films.selectLabel).first(),
  filmVideo: (page: Page) => page.locator('video').first(),
  filmError: (page: Page) =>
    page.getByRole('alert').filter({ hasText: STR.films.videoError }).first(),

  // Shared
  skipLink: (page: Page) => page.getByRole('link', { name: STR.shell.skipLink }).first(),
  main: (page: Page) => page.getByRole('main').first(),
};
