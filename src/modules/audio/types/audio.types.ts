/** Reciters offered by the rare-recitations player (archive.org). */
export type ReciterId = 'menshawy' | 'abdelbaset' | 'tablawy';

/** One randomly picked rare recitation, ready to play. */
export type RareTrack = {
  reciter: ReciterId;
  /** Human label, e.g. the Menshawy country or the archive file name. */
  label: string;
  url: string;
};

/**
 * Player state as a discriminated union — impossible states are impossible
 * (no `isLoading && isError` bag of booleans).
 */
export type AudioPlayerState =
  | { status: 'idle' }
  | { status: 'loading'; track: RareTrack }
  | { status: 'playing'; track: RareTrack }
  | { status: 'paused'; track: RareTrack }
  | { status: 'failed'; track: RareTrack; attempts: number };

/** Outcome of recording one more load failure against the retry budget. */
export type RetryOutcome =
  { shouldRetry: true; attempts: number } | { shouldRetry: false; attempts: number };
