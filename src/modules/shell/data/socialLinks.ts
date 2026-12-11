/**
 * Social links in the footer — the same four destinations the legacy home
 * page linked from its sites bar (YouTube, Facebook, X, GitHub).
 * Lucide no longer ships brand icons, so these render as text links with
 * an external-link mark instead of brand glyphs.
 */
export const SOCIAL_LINKS: readonly { id: string; name: string; url: string }[] = [
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com' },
  { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com' },
  { id: 'x', name: 'X', url: 'https://x.com' },
  { id: 'github', name: 'GitHub', url: 'https://github.com/' },
];
