# E2E testing contract — what the app must expose for these tests

These specs assert behaviour, not implementation (rule 10 §2). They were
adapted to the real components on 2026-12-08 (see `helpers/selectors.ts`
for the per-component map). The app currently exposes **no**
`data-testid` hooks, so selectors use roles + accessible names; the hooks
below are still requested — one attribute each, and they make the suite
resilient to copy changes.

## Requested `data-testid` hooks (none present yet — 2026-12-08)

| testid                                                                                              | Where                               | Purpose                                     |
| --------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------- |
| `prayer-times`                                                                                      | prayer section                      | scope for time assertions                   |
| `prayer-fajr` / `prayer-sunrise` / `prayer-dhuhr` / `prayer-asr` / `prayer-maghrib` / `prayer-isha` | each prayer row                     | exact time per prayer                       |
| `hijri-date`                                                                                        | Hijri date line                     | must read `28`, never `29` (old off-by-one) |
| `weather-widget`                                                                                    | weather card                        | temperature value; hidden on failure        |
| `clock`                                                                                             | live clock                          | ticks                                       |
| `next-prayer`                                                                                       | next-prayer + countdown             | countdown text                              |
| `tasbih-counter`                                                                                    | the big counter circle/button       | the count                                   |
| `tasbih-label`                                                                                      | `الذكر = N` label                   | saved-vs-live label                         |
| `reset-confirm`                                                                                     | reset confirmation dialog           | confirm/cancel buttons                      |
| `radio-audio` / `recitation-audio`                                                                  | `<audio>` elements                  | playback state                              |
| `sites-drawer`                                                                                      | sites drawer                        | list of saved sites                         |
| `add-site-form`                                                                                     | add-site form                       | name/link inputs                            |
| `moshaf-page`                                                                                       | current Mushaf page image/container | page renders                                |
| `moshaf-page-number`                                                                                | page number display                 | 1..604                                      |
| `moshaf-jump`                                                                                       | go-to-page input                    | direct jump                                 |
| `films-select`                                                                                      | stories `<select>`                  | story choice                                |
| `film-video`                                                                                        | `<video>` element                   | playback / error state                      |

Note: the radio is a `<ul>` of station buttons, NOT a `<select>` — there
is no `radio-select` hook to add. The films picker IS a `<select>`.

## Locale — BLOCKER (2026-12-08)

The app has **no runtime language switch**: `src/shared/i18n/index.ts`
hardcodes `lng: 'ar'`; `changeLanguage` is never called; module
components take a `locale` prop defaulting to `'ar'` and HomePage passes
none. The app must honour **one** of:

- `?lang=ar|en` query param, or
- a `locale`/`lang` localStorage key on boot, or
- a visible language switcher calling `changeLanguage`.

Until then the `*-en` E2E projects run the app in Arabic and fail their
`dir`/`lang` assertions — that is the intended signal. `gotoLocalized`
already sends `?lang=` + localStorage keys, so the en suite goes green
with no test change the day the app honours either.

- Arabic pages: `<html lang="ar" dir="rtl">`; English: `lang="en" dir="ltr"`.
- Every critical flow is tested in both languages (rule 10 §4).

## Mocked external services (route interception)

- `api.aladhan.com` — calendarByCity, Cairo, method 5. Mock returns the
  reference day for every day of the month (Fajr 05:06 … Isha 18:18,
  Hijri 28-06-1448). A `fail` variant returns 503.
- `api.open-meteo.com` — returns 17.5 °C (widget rounds to 18°).
  `fail` aborts the request.
- `mp3quran.net/api` — 3 stations, Cairo Quran Radio first.
- `stream.radiojar.com`, `*.archive.org`, `example.com/*.mp3` — served a
  tiny valid silent WAV so `<audio>` can play; `fail` returns 404.
- Films video URLs live on `dn720402.ca.archive.org` (covered by the
  `*.archive.org` pattern above).

## Running

```bash
npm run test:e2e          # all projects (desktop/mobile × ar/en)
npx playwright test --project=desktop-ar
npx playwright test tests/e2e/home.spec.ts
npx playwright test --ui  # watch mode
```

Reports: `playwright-report/` (HTML), traces/video on failure.
