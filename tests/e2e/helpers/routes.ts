// Single source of truth for app routes — mirrors src/config/routes.ts
// (the app's own route table; if it changes, change this file only).
// Real routes: / (home), /moshaf, /films. There is NO /moshaf/read route
// (the old Quran-Reade-Only page has no React route yet).

export const ROUTES = {
  home: '/',
  moshaf: '/moshaf',
  films: '/films',
} as const;

export type RouteName = keyof typeof ROUTES;

export const MOSHAF_FIRST_PAGE = 1;
export const MOSHAF_LAST_PAGE = 604;
