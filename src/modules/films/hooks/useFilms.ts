import { useCallback, useState } from 'react';
import { buildFilmUrl } from '../utils/filmUrl';
import type { FilmPlayerState } from '../types/films.types';

/**
 * Owns the films page state: which film is selected and whether its
 * video failed to load. Selecting a new film clears a previous error
 * (legacy behaviour: the error message hid on every new selection).
 */
export function useFilms() {
  const [state, setState] = useState<FilmPlayerState>({ status: 'idle' });

  const selectFilm = useCallback((file: string) => {
    if (file === '') {
      setState({ status: 'idle' });
      return;
    }
    setState({ status: 'ready', file, src: buildFilmUrl(file) });
  }, []);

  const markFailed = useCallback(() => {
    setState((current) =>
      current.status === 'ready'
        ? { status: 'failed', file: current.file, src: current.src }
        : current,
    );
  }, []);

  return { state, selectFilm, markFailed };
}
