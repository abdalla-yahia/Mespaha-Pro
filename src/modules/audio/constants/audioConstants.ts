import type { ReciterId } from '../types/audio.types';

/**
 * Retry budget for one listening session. Session-scoped on purpose: the
 * legacy bug (~158 errors/second) came from resetting the counter on every
 * new source, so a dead archive.org turned into an unbounded request loop.
 * The counter resets only on a successful `playing` event or on an explicit
 * manual reciter pick — never when the source changes.
 */
export const MAX_AUDIO_RETRIES = 5;

/** Default reciter on first open (matches the legacy page). */
export const DEFAULT_RECITER: ReciterId = 'menshawy';

export const ARCHIVE_DOWNLOAD_BASE = 'https://archive.org/download';
export const MENSHWY_ARCHIVE_HOST = 'https://ia600708.us.archive.org/10/items';

/** archive.org item ids, one per reciter. */
export const ARCHIVE_ITEMS = {
  abdelbaset: 'abdelbasit_486',
  tablawy: 'Mohamad_Mahmoud_Tablaoui_uP_bY_mUSLEm',
  menshawy: 'Menshawy-1',
} as const;

/**
 * Menshawy file counts per country on archive.org (legacy-verified).
 * Numbering starts at 1, not 0. Two files do not exist and must be skipped:
 * `Variable062` and `Egypt001` (Egypt starts at 002).
 */
export type MenshawyCityId = 'Egypt' | 'Syria' | 'Kuwait' | 'Libia' | 'Variable';

export type MenshawyCity = {
  id: MenshawyCityId;
  maxFile: number;
  excludedFiles: readonly number[];
};

export const MENSHWY_CITIES: readonly MenshawyCity[] = [
  { id: 'Egypt', maxFile: 44, excludedFiles: [1] },
  { id: 'Syria', maxFile: 14, excludedFiles: [] },
  { id: 'Kuwait', maxFile: 7, excludedFiles: [] },
  { id: 'Libia', maxFile: 37, excludedFiles: [] },
  { id: 'Variable', maxFile: 87, excludedFiles: [62] },
];
