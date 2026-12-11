import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AudioSection } from '../components/AudioSection';
import { useRareRecitations } from '../hooks/useRareRecitations';

/**
 * Hook-level test: the hook owns the single `<audio>` element, so
 * error/playing events are fired on it directly. Covers the two behaviours
 * the legacy report §9 fixed: retries stay on the CURRENT reciter, and the
 * player stops with a visible failure state after the retry budget instead
 * of looping forever.
 */
function Harness() {
  const { audioRef, state, selectReciter } = useRareRecitations();
  const reciter = state.status === 'idle' ? 'none' : state.track.reciter;
  return (
    <div>
      {/*
        jsx-a11y/media-has-caption معطَّلة هنا بمبرر موثّق: عنصر صوت
        اختباري فقط (بلا فيديو)؛ التسميات التوضيحية مفهوم فيديو ولا يوجد
        مسار تسميات لتيار صوتي — انظر التعليق نفسه في AudioSection.
      */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio ref={audioRef} data-testid="player" />
      <button type="button" onClick={() => selectReciter('tablawy')}>
        tablawy
      </button>
      <span data-testid="status">{state.status}</span>
      <span data-testid="reciter">{reciter}</span>
    </div>
  );
}

function status(): string {
  return screen.getByTestId('status').textContent ?? '';
}

function currentReciter(): string {
  return screen.getByTestId('reciter').textContent ?? '';
}

describe('useRareRecitations', () => {
  it('keeps the current reciter on retry and stops with a failure state', () => {
    render(<Harness />);
    const player = screen.getByTestId('player');

    // Pick Tablawy explicitly.
    fireEvent.click(screen.getByText('tablawy'));
    expect(currentReciter()).toBe('tablawy');
    expect(status()).toBe('loading');

    // Five consecutive failures: each retries the SAME reciter.
    for (let i = 0; i < 5; i++) {
      fireEvent.error(player);
      expect(currentReciter()).toBe('tablawy');
      expect(status()).toBe('loading');
    }
    // Sixth failure: budget spent — visible failure state, no more retries.
    fireEvent.error(player);
    expect(status()).toBe('failed');
    fireEvent.error(player);
    expect(status()).toBe('failed');
  });

  it('resets the budget when a track starts playing', () => {
    render(<Harness />);
    const player = screen.getByTestId('player');
    fireEvent.click(screen.getByText('tablawy'));
    fireEvent.error(player);
    fireEvent.playing(player);
    expect(status()).toBe('playing');
    // A fresh budget again: 5 more failures before the failure state.
    for (let i = 0; i < 5; i++) fireEvent.error(player);
    expect(status()).toBe('loading');
    fireEvent.error(player);
    expect(status()).toBe('failed');
  });

  it('AudioSection renders with the Arabic title by default', () => {
    render(<AudioSection />);
    expect(screen.getByRole('heading', { name: 'تلاوات نادرة' })).toBeInTheDocument();
  });
});
