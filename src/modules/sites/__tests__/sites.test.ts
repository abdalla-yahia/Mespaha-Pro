import { beforeEach, describe, expect, it } from 'vitest';
import { SITES_STORAGE_KEY } from '../constants/sitesConstants';
import { siteFormSchema } from '../schemas/site.schema';
import { loadUserSites, saveUserSites } from '../services/sitesStorage';
import { canonicalSiteUrl, normalizeSiteUrl } from '../utils/normalizeUrl';
import { parseLegacyHtmlSites } from '../utils/parseLegacySites';

/** Minimal in-memory Storage for tests. */
function memoryStorage(initial?: Record<string, string>): Storage {
  const store = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => [...store.keys()][index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

describe('normalizeSiteUrl', () => {
  it('adds https:// when the scheme is missing', () => {
    expect(normalizeSiteUrl('example.com')).toBe('https://example.com');
    expect(normalizeSiteUrl('  example.com/path  ')).toBe('https://example.com/path');
  });

  it('keeps an existing http/https scheme', () => {
    expect(normalizeSiteUrl('http://example.com')).toBe('http://example.com');
    expect(normalizeSiteUrl('https://example.com')).toBe('https://example.com');
  });

  it('canonical form ignores case and a trailing slash', () => {
    expect(canonicalSiteUrl('https://Example.com/')).toBe('https://example.com');
    expect(canonicalSiteUrl('example.com')).toBe('https://example.com');
  });
});

describe('siteFormSchema', () => {
  it('accepts a valid site and normalizes a scheme-less URL', () => {
    const result = siteFormSchema.safeParse({ name: 'مثال', url: 'example.com' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ name: 'مثال', url: 'https://example.com' });
    }
  });

  it('rejects an empty name', () => {
    const result = siteFormSchema.safeParse({ name: '   ', url: 'example.com' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('required');
    }
  });

  it('rejects a URL that is not a URL even after normalization', () => {
    const result = siteFormSchema.safeParse({ name: 'مثال', url: '::::' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('invalidUrl');
    }
  });

  it('rejects a name over 100 characters', () => {
    const result = siteFormSchema.safeParse({ name: 'أ'.repeat(101), url: 'example.com' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('tooLong');
    }
  });
});

describe('parseLegacyHtmlSites', () => {
  it('recovers user links from the legacy innerHTML string, skipping built-ins', () => {
    const html =
      '<div class="sites-child"><a href="https://www.youtube.com">' +
      '<img src="x" alt="youtube"></a></div>' +
      '<div class="sites-child"><a href="https://mysite.example">' +
      '<img src="https://mysite.example/favicon.ico" alt="موقعي"></a></div>';
    const sites = parseLegacyHtmlSites(html);
    expect(sites).toHaveLength(1);
    expect(sites[0]?.name).toBe('موقعي');
    expect(sites[0]?.url).toBe('https://mysite.example');
  });
});

describe('loadUserSites / saveUserSites (key Sitees_added)', () => {
  let storage: Storage;
  beforeEach(() => {
    storage = memoryStorage();
  });

  it('round-trips the new array format under the legacy key', () => {
    saveUserSites(storage, [{ id: '1', name: 'مثال', url: 'https://example.com' }]);
    expect(storage.getItem(SITES_STORAGE_KEY)).toContain('example.com');
    expect(loadUserSites(storage)).toEqual([{ id: '1', name: 'مثال', url: 'https://example.com' }]);
  });

  it('migrates a legacy HTML string and re-saves it as an array', () => {
    storage.setItem(
      SITES_STORAGE_KEY,
      JSON.stringify(
        '<div class="sites-child"><a href="https://mysite.example">' +
          '<img src="https://mysite.example/favicon.ico" alt="موقعي"></a></div>',
      ),
    );
    const sites = loadUserSites(storage);
    expect(sites).toHaveLength(1);
    expect(sites[0]?.url).toBe('https://mysite.example');
    expect(JSON.parse(storage.getItem(SITES_STORAGE_KEY) ?? '')).toHaveLength(1);
    expect(Array.isArray(JSON.parse(storage.getItem(SITES_STORAGE_KEY) ?? ''))).toBe(true);
  });

  it('removes a corrupt value and returns [] instead of throwing', () => {
    storage.setItem(SITES_STORAGE_KEY, '{not json');
    expect(loadUserSites(storage)).toEqual([]);
    expect(storage.getItem(SITES_STORAGE_KEY)).toBeNull();
  });

  it('removes an invalid array and returns []', () => {
    storage.setItem(SITES_STORAGE_KEY, JSON.stringify([{ name: 'no id no url' }]));
    expect(loadUserSites(storage)).toEqual([]);
    expect(storage.getItem(SITES_STORAGE_KEY)).toBeNull();
  });
});
