import { useCallback, useEffect, useState } from 'react';
import { MAX_USER_SITES } from '../constants/sitesConstants';
import { loadUserSites, saveUserSites } from '../services/sitesStorage';
import { canonicalSiteUrl } from '../utils/normalizeUrl';
import { createUserSiteId } from '../utils/parseLegacySites';
import type { SiteFormOutput } from '../schemas/site.schema';
import type { UserSite } from '../types/sites.types';

export type AddSiteResult = 'added' | 'duplicate' | 'full';

/**
 * Owns the user-added sites: loads them once from localStorage (legacy
 * key `Sitees_added`), persists every change, de-duplicates by canonical
 * URL and caps the list at `MAX_USER_SITES`.
 */
export function useUserSites() {
  const [sites, setSites] = useState<UserSite[]>(() => loadUserSites(window.localStorage));

  useEffect(() => {
    saveUserSites(window.localStorage, sites);
  }, [sites]);

  const addSite = useCallback(
    (values: SiteFormOutput): AddSiteResult => {
      if (sites.some((site) => canonicalSiteUrl(site.url) === canonicalSiteUrl(values.url))) {
        return 'duplicate';
      }
      if (sites.length >= MAX_USER_SITES) return 'full';
      setSites([...sites, { id: createUserSiteId(), name: values.name, url: values.url }]);
      return 'added';
    },
    [sites],
  );

  const removeSite = useCallback((id: string) => {
    setSites((current) => current.filter((site) => site.id !== id));
  }, []);

  return { sites, addSite, removeSite };
}
