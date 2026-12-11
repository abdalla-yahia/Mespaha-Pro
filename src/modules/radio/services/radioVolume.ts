import { DEFAULT_VOLUME, VOLUME_STORAGE_KEY } from '../constants/radioConstants';

/**
 * Radio volume persistence. Legacy key `volume_audio`, stored as a string
 * in 0..1 — kept byte-compatible so existing users keep their volume.
 * Out-of-range or unparsable values degrade to the default instead of
 * breaking playback.
 */

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_VOLUME;
  return Math.min(1, Math.max(0, value));
}

export function loadVolume(storage: Storage): number {
  const raw = storage.getItem(VOLUME_STORAGE_KEY);
  if (raw === null) return DEFAULT_VOLUME;
  return clampVolume(Number(raw));
}

export function saveVolume(storage: Storage, volume: number): void {
  storage.setItem(VOLUME_STORAGE_KEY, String(clampVolume(volume)));
}
