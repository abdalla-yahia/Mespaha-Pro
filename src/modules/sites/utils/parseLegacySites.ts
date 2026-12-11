import { BUILT_IN_SITES } from '../data/builtInSites';
import { canonicalSiteUrl, normalizeSiteUrl } from './normalizeUrl';
import type { UserSite } from '../types/sites.types';

let fallbackIdCounter = 0;

/** Stable id for a new user site (`crypto.randomUUID` with a fallback). */
export function createUserSiteId(): string {
  const cryptoObj = globalThis.crypto;
  if (typeof cryptoObj?.randomUUID === 'function') return cryptoObj.randomUUID();
  fallbackIdCounter += 1;
  return `site-${Date.now()}-${fallbackIdCounter}`;
}

/**
 * Recovers user sites from the **legacy** stored value:
 * `JSON.stringify(sites.innerHTML)` — an HTML string of `<a>` links.
 * Built-in links are filtered out (they ship with the app now), the rest
 * keep their name (from the favicon `alt` or the link text) and URL.
 * Runs in `O(n)` over the recovered links.
 */
export function parseLegacyHtmlSites(html: string): UserSite[] {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const builtIn = new Set(BUILT_IN_SITES.map((site) => canonicalSiteUrl(site.url)));
  const seen = new Set<string>();
  const sites: UserSite[] = [];

  for (const anchor of doc.querySelectorAll('a[href]')) {
    const href = anchor.getAttribute('href') ?? '';
    if (!/^https?:\/\//i.test(href)) continue;
    const url = normalizeSiteUrl(href);
    const canonical = canonicalSiteUrl(url);
    if (builtIn.has(canonical) || seen.has(canonical)) continue;
    seen.add(canonical);
    const img = anchor.querySelector('img');
    const name = (img?.getAttribute('alt') ?? anchor.textContent ?? '').trim() || url;
    sites.push({ id: createUserSiteId(), name, url });
  }
  return sites;
}
