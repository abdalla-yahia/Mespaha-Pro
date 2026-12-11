import { FILMS_ARCHIVE_BASE_URL } from '../constants/filmsConstants';

/**
 * Builds the playable archive.org URL for a film file.
 * The file name is trimmed (the legacy list had stray spaces/tabs) and
 * fully URL-encoded — `O(n)` in the file-name length.
 */
export function buildFilmUrl(file: string): string {
  return FILMS_ARCHIVE_BASE_URL + encodeURIComponent(file.trim());
}

/** Display title: the file name without its `.mp4` suffix. */
export function displayFilmTitle(file: string): string {
  return file.trim().replace(/\.mp4$/i, '');
}
