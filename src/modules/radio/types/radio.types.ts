/** One radio station, from the mp3quran API or the Cairo entry. */
export type RadioStation = {
  id: string;
  name: string;
  url: string;
};

/** Station list state as a discriminated union. */
export type RadioListState =
  | { status: 'loading' }
  | { status: 'ready'; stations: readonly RadioStation[]; fromFallback: boolean }
  | { status: 'failed'; stations: readonly RadioStation[] };

/** Player state for the single radio `<audio>` element. */
export type RadioPlayerState =
  | { status: 'idle' }
  | { status: 'loading'; station: RadioStation }
  | { status: 'playing'; station: RadioStation }
  | { status: 'paused'; station: RadioStation }
  | { status: 'failed'; station: RadioStation };
