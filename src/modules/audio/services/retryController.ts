import { MAX_AUDIO_RETRIES } from '../constants/audioConstants';
import type { RetryOutcome } from '../types/audio.types';

/**
 * Session-scoped retry budget for the rare-recitations player.
 *
 * The legacy defect (mespaha-review-report.md §9): the failure counter was
 * reset every time a new file was picked, so a persistently failing
 * archive.org produced an unbounded retry loop (~158 errors/second).
 * This controller is deliberately NOT reset by a source change: it resets
 * only on `recordSuccess()` (the `playing` event) or an explicit manual
 * `reset()` (user picks a reciter). Pure logic — no DOM, fully unit-tested.
 */
export function createRetryController(maxAttempts: number = MAX_AUDIO_RETRIES) {
  let attempts = 0;

  return {
    get attempts(): number {
      return attempts;
    },
    /** Record one load failure. Returns whether another retry is allowed. */
    recordFailure(): RetryOutcome {
      attempts += 1;
      // Legacy parity: 5 retries are allowed (failures 1..5 each retry once);
      // the 6th consecutive failure stops and surfaces the failure message.
      return attempts <= maxAttempts
        ? { shouldRetry: true, attempts }
        : { shouldRetry: false, attempts };
    },
    /** A track started playing: the budget is restored. */
    recordSuccess(): void {
      attempts = 0;
    },
    /** Explicit user action (manual reciter pick): fresh budget. */
    reset(): void {
      attempts = 0;
    },
  };
}

export type RetryController = ReturnType<typeof createRetryController>;
