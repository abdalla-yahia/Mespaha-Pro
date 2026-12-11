import type { RadioStation } from '../types/radio.types';

/**
 * Quran Kareem Radio from Cairo — always first in the list.
 * Verified streaming MP3 on 2026-12-08 (HTTP 200, audio/mpeg).
 * The legacy page used a signed radiojar URL with an expiry token; the
 * plain stream URL below is the stable form and was verified live.
 */
export const CAIRO_STATION: RadioStation = {
  id: 'cairo-quran-kareem',
  name: 'إذاعة القرآن الكريم من القاهرة',
  url: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
};

/** mp3quran.net radios API (same source as the legacy page). */
export const RADIOS_API_URL = 'https://mp3quran.net/api/v3/radios';

/** Legacy localStorage key for the radio volume (0..1, stored as a string). */
export const VOLUME_STORAGE_KEY = 'volume_audio';

/** localStorage key for favourited station urls. */
export const FAVORITES_STORAGE_KEY = 'mespaha_radio_favorites';

/** Default volume when nothing is stored yet. */
export const DEFAULT_VOLUME = 1;
