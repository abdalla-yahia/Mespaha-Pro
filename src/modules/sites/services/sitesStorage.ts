import { SITES_STORAGE_KEY } from '../constants/sitesConstants';
import { storedSitesSchema } from '../schemas/site.schema';
import { parseLegacyHtmlSites } from '../utils/parseLegacySites';
import type { UserSite } from '../types/sites.types';

/**
 * Loads the user's added sites from localStorage (key `Sitees_added` —
 * the legacy key, for compatibility with data saved by the old site).
 *
 * Accepted shapes:
 * - JSON array of `{ id, name, url }` (new format, Zod-validated);
 * - JSON string of HTML (legacy format) → links are recovered and the
 *   value is re-saved in the new format;
 * - anything else / corrupt JSON → the key is removed (legacy behaviour:
 *   a corrupt value must not kill the module) and `[]` is returned.
 */
export function loadUserSites(storage: Storage): UserSite[] {
  const raw = storage.getItem(SITES_STORAGE_KEY);
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    storage.removeItem(SITES_STORAGE_KEY);
    return [];
  }
  if (Array.isArray(parsed)) {
    const result = storedSitesSchema.safeParse(parsed);
    if (!result.success) {
      storage.removeItem(SITES_STORAGE_KEY);
      return [];
    }
    return result.data;
  }
  if (typeof parsed === 'string') {
    const sites = parseLegacyHtmlSites(parsed);
    saveUserSites(storage, sites);
    return sites;
  }
  storage.removeItem(SITES_STORAGE_KEY);
  return [];
}

/** Persists user-added sites under the legacy key. */
export function saveUserSites(storage: Storage, sites: readonly UserSite[]): void {
  storage.setItem(SITES_STORAGE_KEY, JSON.stringify(sites));
}
