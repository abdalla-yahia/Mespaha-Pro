/**
 * Click sound for the counter, ported from the legacy page: every tap played
 * `audio3` (`public/audio/Pop-2.wav`). Fire-and-forget — a missing file or
 * an environment without audio (jsdom, autoplay blocks) must never break
 * the tap. `import.meta.env.BASE_URL` keeps the path correct on GitHub
 * Pages (relative base `./`) as well as on Vercel.
 */
export function playClickSound(): void {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
  try {
    const audio = new Audio(`${import.meta.env.BASE_URL}audio/Pop-2.wav`);
    const played = audio.play() as unknown;
    if (played && typeof (played as Promise<void>).catch === 'function') {
      (played as Promise<void>).catch(() => {
        /* autoplay / missing file: the tap still counts */
      });
    }
  } catch {
    // Audio must never break the counter.
  }
}
