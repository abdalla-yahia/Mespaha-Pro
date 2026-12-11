/**
 * كل مسارات التطبيق — المكان الوحيد الذي تعيش فيه.
 * لا تستخدم string literal لمسار في أي مكون؛ استورد من هنا.
 */
export const ROUTES = {
  home: '/',
  moshaf: '/moshaf',
  films: '/films',
  notFound: '*',
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = (typeof ROUTES)[RouteKey];

/** روابط التنقل الرئيسية، بالترتيب الظاهر في الواجهة. */
export const NAV_ROUTES: ReadonlyArray<{ key: RouteKey; path: string }> = [
  { key: 'home', path: ROUTES.home },
  { key: 'moshaf', path: ROUTES.moshaf },
  { key: 'films', path: ROUTES.films },
] as const;
