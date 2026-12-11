# E2E — Mespaha-Pro React migration (Phase 1, 2026-12-08)

Playwright + `@axe-core/playwright` setup for the React + Vite + TypeScript
migration. Specs are grounded in the real components (read while adapting
them — see `helpers/selectors.ts` header for the per-component map).

## Status

- **Moved into the project** (`tests/e2e/` + `playwright.config.ts` at the
  root). `@axe-core/playwright` 4.14.1 installed as a devDependency;
  `@playwright/test` 1.65.2 was already present. `npm run test:e2e` /
  `test:e2e:ui` scripts already existed in `package.json`.
- The scaffold's `e2e/home.spec.ts` smoke test was moved to
  `tests/e2e/smoke.spec.ts` (with API mocks added; films heading corrected
  to "قصص القرآن").
- Harness validated standalone (see "Harness self-test" below).

## Known blockers (found while grounding the specs — Phase 2 signals)

1. **No runtime language switch.** `src/shared/i18n/index.ts` hardcodes
   `lng: 'ar'`; `changeLanguage` is exported but never called; module
   components take a `locale` prop defaulting to `'ar'` and HomePage
   passes none. So the `*-en` projects run the app in Arabic and their
   `dir`/`lang` assertions fail until the app honours `?lang=`, a
   `locale` localStorage key, or a visible switcher. `gotoLocalized`
   already sends `?lang=` + localStorage keys, so the en suite goes
   green with no test change the day the app honours either.
2. **Moshaf page landed mid-Phase-1, build currently broken.** The real
   `MoshafPage` (reader, toolbar, search, recitation) landed on
   2026-12-08 evening and `moshaf.spec.ts` is grounded in it — but
   `npm run build` fails on a tsc error in the new page
   (`MoshafPage.tsx:34`, `exactOptionalPropertyTypes` vs the optional
   `probeAssets` prop). Not fixed here: the module agent was actively
   editing that file. There is no `/moshaf/read` route (old
   Quran-Reade-Only page).
3. **No `data-testid` hooks** anywhere in the app — selectors use roles
   - accessible names instead (see `TESTING-CONTRACT.md`).

### jest-axe (component tests — owned by module agents)

Rule 10 §4 wants `jest-axe` on components too. That lives in each module's
`__tests__/` (Vitest + React Testing Library), not here. Suggested devDeps
for the project: `jest-axe`, plus in `vitest.setup.ts`:

```ts
import * as matchers from 'jest-axe/matchers';
expect.extend(matchers);
```

## Layout

| File                             | What it is                                                                                                 |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `playwright.config.ts`           | baseURL on `npm run preview` (port 4173); 4 projects: desktop/mobile × ar/en                               |
| `tests/e2e/smoke.spec.ts`        | scaffold smoke test (no console errors, routes render, 404)                                                |
| `tests/e2e/home.spec.ts`         | prayer times (mocked reference values), Hijri 28, weather, clock, countdown, failure path                  |
| `tests/e2e/tasbih.spec.ts`       | count / save / restore / fresh dhikr / reset-with-confirm / reload persistence / storage isolation         |
| `tests/e2e/audio-radio.spec.ts`  | radio list + playback, recitations, failure message + retry cap (5)                                        |
| `tests/e2e/moshaf.spec.ts`       | pages 1..604, jump, boundaries, image load (grounded in the real page; build currently broken — see above) |
| `tests/e2e/sites.spec.ts`        | drawer open, add site, spaces in name, https normalisation                                                 |
| `tests/e2e/films.spec.ts`        | 44-story select, video load, video-error message                                                           |
| `tests/e2e/a11y.spec.ts`         | axe zero-violations on every route; keyboard walk; skip link; focus indicator; img alt                     |
| `tests/e2e/responsive.spec.ts`   | no horizontal overflow at 360/768/1024/1440; overlap; 44px touch targets                                   |
| `tests/e2e/helpers/mocks.ts`     | route interception for Aladhan / Open-Meteo / mp3quran / radiojar / archive.org                            |
| `tests/e2e/helpers/mock-data.ts` | reference payloads (Fajr 05:06 … Isha 18:18, Hijri 28-06-1448, 17.5 °C)                                    |
| `tests/e2e/helpers/fixtures.ts`  | locale-aware `gotoApp`, auto-mocked APIs                                                                   |
| `tests/e2e/helpers/selectors.ts` | role-first locators grounded in the real components                                                        |
| `tests/e2e/helpers/strings.ts`   | ar/en label regexes copied from the modules' i18n files                                                    |
| `tests/e2e/helpers/a11y.ts`      | `expectNoAxeViolations`, `expectNoHorizontalOverflow`                                                      |
| `tests/e2e/helpers/routes.ts`    | route table mirroring `src/config/routes.ts`                                                               |
| `tests/e2e/TESTING-CONTRACT.md`  | data-testid hooks + locale mechanism the app must honour                                                   |

## Grounded facts (not assumptions)

1. Routes: `/` home, `/moshaf`, `/films` — matches `src/config/routes.ts`.
2. Prayer rows are `<li>` with 12-hour `<time>` ("05:06 AM"); Dhuhr
   11:47 → AM via `format12Hour`. Error branch: role=alert + retry
   button, no rows at all. Hijri day comes straight from the API (no +1).
3. Weather shows `Math.round(17.5)` = 18°; widget returns null on error.
4. Tasbih counter is a real `<button>` (Latin digits via
   `ar-EG-u-nu-latn`); four buttons keep the verified legacy behaviour;
   reset clears only the tasbih key, never `Sitees_added`/`volume_audio`.
5. Radio is a `<ul>` of station buttons (Cairo first), one `<audio>`;
   list failure shows a saved-list fallback + alert. Audio failure:
   retries capped at 5 (`MAX_AUDIO_RETRIES`), then an alert.
6. Films picker is a `<select>` (44 options + placeholder); video URLs
   are `dn720402.ca.archive.org/.../*.mp4`.
7. Sites drawer opens with one tap on a fixed 48×48 toggle; add button
   lives inside the drawer; storage key `Sitees_added` (`{id, name, url}`).
8. Skip link exists (`#main-content`); `<main>` got `tabIndex={-1}` as a
   Phase 1 integration fix so it receives keyboard focus.

## Harness self-test

Validates the mocks, payload builders, WAV helper and axe runner without
the app (temporary file, delete once real specs run green):

```bash
npx playwright test --config harness.config.ts tests/e2e/harness-smoke.spec.ts
```

## Running

```bash
npm run test:e2e                              # everything
npx playwright test --project=desktop-ar      # one project
npx playwright test tests/e2e/home.spec.ts    # one file
```
