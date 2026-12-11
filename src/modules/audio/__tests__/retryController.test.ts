import { describe, expect, it } from 'vitest';
import { MAX_AUDIO_RETRIES } from '../constants/audioConstants';
import { createRetryController } from '../services/retryController';

describe('createRetryController — session retry budget (legacy §9 fix)', () => {
  it('allows exactly MAX_AUDIO_RETRIES retries, then stops', () => {
    const controller = createRetryController();
    expect(MAX_AUDIO_RETRIES).toBe(5);
    for (let i = 1; i <= 5; i++) {
      const outcome = controller.recordFailure();
      expect(outcome).toEqual({ shouldRetry: true, attempts: i });
    }
    expect(controller.recordFailure()).toEqual({ shouldRetry: false, attempts: 6 });
    // Still stopped on further failures — no unbounded loop, ever.
    expect(controller.recordFailure()).toEqual({ shouldRetry: false, attempts: 7 });
  });

  it('resets the budget on a successful play', () => {
    const controller = createRetryController();
    controller.recordFailure();
    controller.recordFailure();
    controller.recordSuccess();
    expect(controller.attempts).toBe(0);
    expect(controller.recordFailure()).toEqual({ shouldRetry: true, attempts: 1 });
  });

  it('resets the budget on an explicit manual reset', () => {
    const controller = createRetryController();
    for (let i = 0; i < 5; i++) controller.recordFailure();
    controller.reset();
    expect(controller.recordFailure()).toEqual({ shouldRetry: true, attempts: 1 });
  });

  it('respects a custom budget', () => {
    const controller = createRetryController(2);
    expect(controller.recordFailure().shouldRetry).toBe(true);
    expect(controller.recordFailure().shouldRetry).toBe(true);
    expect(controller.recordFailure().shouldRetry).toBe(false);
  });
});
