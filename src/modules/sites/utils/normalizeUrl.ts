/**
 * Normalizes a user-typed site URL (legacy rule, review §7):
 * trims it and prepends `https://` when no scheme is present, so a bare
 * `example.com` never resolves relative to this page.
 */
export function normalizeSiteUrl(raw: string): string {
  const url = raw.trim();
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) return url;
  return `https://${url}`;
}

/** Canonical form used for de-duplication: normalized, no trailing slash. */
export function canonicalSiteUrl(raw: string): string {
  return normalizeSiteUrl(raw).replace(/\/+$/, '').toLowerCase();
}
