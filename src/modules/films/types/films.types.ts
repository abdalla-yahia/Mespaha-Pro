import type { Locale } from '../utils/translate';

/** Props of the public films page. */
export type FilmsPageProps = {
  locale?: Locale;
};

/**
 * Player state as a discriminated union — a film is either unselected,
 * ready to play, or failed to load (never a dead player with no message,
 * the legacy bug fixed in review §7).
 */
export type FilmPlayerState =
  | { status: 'idle' }
  | { status: 'ready'; file: string; src: string }
  | { status: 'failed'; file: string; src: string };
