import type { FilmPlayerState } from '../types/films.types';

export type FilmPlayerProps = {
  state: FilmPlayerState;
  onError: () => void;
  /** Message shown when the video fails to load. */
  loadErrorMessage: string;
  /** Hint shown before any film is chosen. */
  emptyMessage: string;
};

/**
 * The video player. No film selected → a prepared video area (same
 * 16:9 frame the player will fill) with the invitation centred in it,
 * not a bare line of text on an otherwise empty page. A failed load
 * shows a visible message (legacy: a dead player, silence).
 */
export function FilmPlayer({ state, onError, loadErrorMessage, emptyMessage }: FilmPlayerProps) {
  if (state.status === 'idle') {
    return (
      <div
        role="status"
        style={{
          width: '100%',
          maxWidth: 960,
          marginTop: '1rem',
          aspectRatio: '16 / 9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
          textAlign: 'center',
          color: 'var(--color-text-muted)',
          backgroundColor: 'var(--color-surface-sunken)',
          border: '1px dashed var(--color-border-strong)',
          borderRadius: 14,
          fontSize: '1.125rem',
        }}
      >
        {emptyMessage}
      </div>
    );
  }
  return (
    <div style={{ marginTop: '1rem' }}>
      {/* The legacy archive.org films ship no caption files, and an empty
          track would be a lie to assistive tech — hence no <track>. */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        key={state.src}
        src={state.src}
        autoPlay
        controls
        onError={onError}
        style={{ width: '100%', maxWidth: 960, background: '#1C2420' }}
      />
      {state.status === 'failed' && (
        <p role="alert" style={{ color: 'var(--color-danger-ink)', fontWeight: 700 }}>
          {loadErrorMessage}
        </p>
      )}
    </div>
  );
}
