// Audio & radio: station list from the mocked mp3quran API, playback
// reaching a playable state (mocked streams serve a valid silent WAV),
// and failure paths that show a message instead of a dead player.
// The old static bug: a recitation retry loop firing ~158 errors/second
// with no cap — the React build caps retries at 5 (MAX_AUDIO_RETRIES)
// and shows a message.
// Real UI (read 2026-12-08): RadioSection is a virtualized list of station
// <button>s (role=list, Cairo first) with ONE <audio> in the section —
// not a <select>. Only the visible window is rendered.
// AudioSection has three reciter <button>s and ONE <audio> in its section.

import { expect, test } from './helpers/fixtures';
import { sel } from './helpers/selectors';
import { expectNoAxeViolations } from './helpers/a11y';
import { STR } from './helpers/strings';

test.describe('audio & radio', () => {
  test('radio list loads and Cairo Quran Radio is offered first', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await expect(sel.radioSection(page)).toBeVisible();
    const cairo = sel.radioStationButton(page, STR.radio.cairoQuran);
    await expect(cairo).toBeVisible();
    // Cairo is the first station button in the list.
    const first = sel.radioSection(page).getByRole('button').first();
    await expect(first).toContainText(STR.radio.cairoQuran);
  });

  test('choosing a station loads its stream into the radio player', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await sel.radioStationButton(page, STR.radio.cairoQuran).click();
    const audio = sel.radioAudio(page);
    await expect(audio).toHaveAttribute('src', /radiojar/);
    // The mocked stream is a valid WAV: the element must not be in error.
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const section = document.querySelector('section[aria-labelledby="radio-section-title"]');
          const el = section?.querySelector('audio') as HTMLAudioElement | null;
          return el ? { error: !!el.error, src: el.currentSrc } : null;
        }),
      )
      .toMatchObject({ error: false });
  });

  test('radio list failure shows a message instead of a silent dead player', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home', { radios: 'fail' });
    // The component shows a saved-list fallback + an explicit alert.
    await expect(sel.radioListFailed(page)).toBeVisible();
    const bodyText = (await page.locator('body').innerText()).toLowerCase();
    expect(bodyText).not.toContain('nan');
    expect(bodyText).not.toContain('undefined');
  });

  test('rare-recitation buttons load playable audio (Menshawy / Abdulbaset / Tablawy)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home');
    for (const name of [STR.audio.menshawy, STR.audio.abdulbaset, STR.audio.tablawy]) {
      const button = sel.recitationButton(page, name);
      await expect(button).toBeVisible();
      await button.click();
      const audio = sel.recitationAudio(page);
      await expect(audio).toHaveAttribute('src', /.+/);
      await expect
        .poll(async () =>
          page.evaluate(() => {
            const section = document.querySelector(
              'section[aria-labelledby="audio-section-title"]',
            );
            const el = section?.querySelector('audio') as HTMLAudioElement | null;
            return el ? !!el.error : null;
          }),
        )
        .toBe(false);
    }
  });

  test('audio failure caps retries and shows a message (no infinite error loop)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('home', { audio: 'fail' });
    await sel.recitationButton(page, STR.audio.menshawy).click();
    // The app must surface a failure message (≤ 5 retries, then stop).
    await expect(sel.audioError(page)).toBeVisible({ timeout: 15_000 });
    // Count failed audio requests after the message appears: the retry
    // storm must be over (old static bug: ~158 errors/second, unbounded).
    let failedAfterMessage = 0;
    page.on('requestfailed', (req) => {
      if (req.url().includes('archive.org') || req.url().includes('.mp3')) failedAfterMessage++;
    });
    page.on('response', (res) => {
      if (
        res.status() >= 400 &&
        (res.url().includes('archive.org') || res.url().includes('.mp3'))
      ) {
        failedAfterMessage++;
      }
    });
    await page.waitForTimeout(5000);
    expect(failedAfterMessage).toBeLessThan(5);
  });

  test('axe: zero violations on the audio/radio area', async ({ page, gotoApp }) => {
    await gotoApp('home');
    await expect(sel.radioSection(page)).toBeVisible();
    await expectNoAxeViolations(page);
  });
});
