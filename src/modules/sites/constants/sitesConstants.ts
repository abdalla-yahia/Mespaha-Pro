/**
 * localStorage key for user-added sites — the **same key the legacy site
 * used** (`Sitees_added`), so existing user data survives the migration.
 * The legacy value was `JSON.stringify(sites.innerHTML)` (an HTML string);
 * the new value is a JSON array of `{ id, name, url }`. `loadUserSites`
 * migrates the legacy shape on first read.
 */
export const SITES_STORAGE_KEY = 'Sitees_added';

/** Hard cap on user-added sites, to keep the drawer usable. */
export const MAX_USER_SITES = 50;
