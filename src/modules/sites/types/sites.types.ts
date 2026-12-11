import type { Locale } from '../utils/translate';

/** A site the user added (stored in localStorage as a JSON array). */
export type UserSite = {
  id: string;
  name: string;
  url: string;
};

/** A built-in quick site shipped with the app (never stored). */
export type BuiltInSite = {
  id: string;
  name: string;
  url: string;
};

/** Raw values of the add-site form (before URL normalization). */
export type SiteFormValues = {
  name: string;
  url: string;
};

export type SitesDrawerProps = {
  locale?: Locale;
};
