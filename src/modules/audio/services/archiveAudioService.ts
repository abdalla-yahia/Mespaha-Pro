import {
  ARCHIVE_DOWNLOAD_BASE,
  ARCHIVE_ITEMS,
  MENSHWY_ARCHIVE_HOST,
  MENSHWY_CITIES,
} from '../constants/audioConstants';
import { ABDELBASET_NUMBERS, TABLAWY_FILES } from '../data/archiveAudio';
import type { MenshawyCityId } from '../constants/audioConstants';
import type { RareTrack, ReciterId } from '../types/audio.types';
import { pickRandomInt, pickRandomItem } from '../utils/pickRandom';

/** Pad a Menshawy file number to 3 digits, as archive.org names them. */
export function padMenshawyNumber(n: number): string {
  return String(n).padStart(3, '0');
}

export function buildAbdelbasetUrl(n: number): string {
  return `${ARCHIVE_DOWNLOAD_BASE}/${ARCHIVE_ITEMS.abdelbaset}/${n}.mp3`;
}

export function buildTablawyUrl(fileName: string): string {
  return `${ARCHIVE_DOWNLOAD_BASE}/${ARCHIVE_ITEMS.tablawy}/${encodeURIComponent(fileName)}`;
}

export function buildMenshawyUrl(city: MenshawyCityId, n: number): string {
  const padded = padMenshawyNumber(n);
  return `${MENSHWY_ARCHIVE_HOST}/${ARCHIVE_ITEMS.menshawy}/${city}/${city}${padded}.mp3`;
}

/** Pick a random Menshawy track, skipping the two files that don't exist. */
export function pickMenshawyTrack(random: () => number = Math.random): RareTrack {
  const city = pickRandomItem(MENSHWY_CITIES, random);
  let n = pickRandomInt(1, city.maxFile, random);
  while (city.excludedFiles.includes(n)) {
    n = pickRandomInt(1, city.maxFile, random);
  }
  return { reciter: 'menshawy', label: city.id, url: buildMenshawyUrl(city.id, n) };
}

export function pickAbdelbasetTrack(random: () => number = Math.random): RareTrack {
  const n = pickRandomItem(ABDELBASET_NUMBERS, random);
  return { reciter: 'abdelbaset', label: String(n), url: buildAbdelbasetUrl(n) };
}

export function pickTablawyTrack(random: () => number = Math.random): RareTrack {
  const file = pickRandomItem(TABLAWY_FILES, random);
  return { reciter: 'tablawy', label: file, url: buildTablawyUrl(file) };
}

/**
 * Pick a random rare recitation from the CURRENT reciter's verified list.
 * Never generates numbers/filenames arithmetically — the lists are the
 * source of truth (see data/archiveAudio.ts). Complexity: O(1).
 */
export function pickRandomTrack(reciter: ReciterId, random: () => number = Math.random): RareTrack {
  if (reciter === 'abdelbaset') return pickAbdelbasetTrack(random);
  if (reciter === 'tablawy') return pickTablawyTrack(random);
  return pickMenshawyTrack(random);
}
