import type { BuiltInSite } from '../types/sites.types';

/**
 * Built-in quick sites — the same seven links the legacy home page showed
 * in its sites bar (Google, Chrome, YouTube, Facebook, X, Udemy, GitHub).
 * They are shipped, never stored; user-added sites live in localStorage.
 */
export const BUILT_IN_SITES: readonly BuiltInSite[] = [
  { id: 'google', name: 'Google', url: 'https://www.google.com' },
  { id: 'chrome', name: 'Chrome', url: 'https://www.google.com/chrome/' },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com' },
  { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com' },
  { id: 'x', name: 'X', url: 'https://x.com' },
  { id: 'udemy', name: 'Udemy', url: 'https://www.udemy.com/home/my-courses/learning/' },
  { id: 'github', name: 'GitHub', url: 'https://github.com/' },
];
