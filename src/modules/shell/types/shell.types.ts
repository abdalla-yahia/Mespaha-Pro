import type { ReactNode } from 'react';
import type { Locale } from '../utils/translate';

/** Props of the public app layout (header + nav + footer around a page). */
export type AppLayoutProps = {
  children: ReactNode;
  locale?: Locale;
};

/** Props shared by the designed error pages. */
export type ErrorPageProps = {
  locale?: Locale;
};

/** Props shared by header / footer. */
export type ShellChromeProps = {
  locale?: Locale;
};
