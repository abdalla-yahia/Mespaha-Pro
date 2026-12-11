import { CAIRO_STATION, RADIOS_API_URL } from '../constants/radioConstants';
import { FALLBACK_RADIO_STATIONS } from '../data/fallbackStations';
import { radiosResponseSchema } from '../schemas/radio.schema';
import type { RadioStation } from '../types/radio.types';

export class RadioListError extends Error {
  constructor(message = 'radio list request failed') {
    super(message);
    this.name = 'RadioListError';
  }
}

/**
 * Cairo first, then the mp3quran list, de-duplicated by URL (the API list
 * never contains Cairo, but the de-dupe keeps the invariant explicit).
 */
export function mergeStations(live: readonly RadioStation[]): readonly RadioStation[] {
  const seen = new Set<string>([CAIRO_STATION.url]);
  const merged: RadioStation[] = [CAIRO_STATION];
  for (const station of live) {
    if (!seen.has(station.url)) {
      seen.add(station.url);
      merged.push(station);
    }
  }
  return merged;
}

/**
 * Fetch the live station list. Throws RadioListError on any failure
 * (network, non-OK status, or a payload that fails Zod validation) so the
 * caller can fall back to the snapshot AND show a visible error — a failed
 * radio list must never fail silently (documented legacy defect).
 *
 * The `fetcher` parameter defaults to the global fetch and is injectable
 * for tests. When the app shell's single HTTP client lands, this service
 * should call it instead of fetch directly.
 */
export async function fetchRadioStations(
  fetcher: typeof fetch = fetch,
  signal?: AbortSignal,
): Promise<readonly RadioStation[]> {
  let response: Response;
  try {
    response = await fetcher(RADIOS_API_URL, signal === undefined ? undefined : { signal });
  } catch {
    throw new RadioListError('radio list request failed');
  }
  if (!response.ok) throw new RadioListError(`radio list HTTP ${response.status}`);
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new RadioListError('radio list response is not JSON');
  }
  const parsed = radiosResponseSchema.safeParse(payload);
  if (!parsed.success) throw new RadioListError('radio list payload invalid');
  return mergeStations(parsed.data.radios);
}

/** Static snapshot used only when the live request fails. */
export function fallbackStations(): readonly RadioStation[] {
  return mergeStations(FALLBACK_RADIO_STATIONS);
}
