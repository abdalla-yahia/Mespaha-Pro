import { Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui';
import { SiteIcon } from './SiteIcon';
import type { BuiltInSite, UserSite } from '../types/sites.types';

export type SiteLinkProps = {
  site: BuiltInSite | UserSite;
  /** Accessible label for the link (already includes the site name). */
  openLabel: string;
  /** When present, a delete button is shown (user sites only). */
  onDelete?: () => void;
  deleteLabel?: string;
};

/** One site tile: favicon + name, opening in a new tab (safe `rel`). */
export function SiteLink({ site, openLabel, onDelete, deleteLabel }: SiteLinkProps) {
  return (
    <li
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        minHeight: 44,
        padding: '0.25rem 0.5rem',
        border: '1px solid var(--color-gold)',
        borderRadius: 8,
        background: 'var(--color-surface)',
      }}
    >
      <a
        href={site.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={openLabel}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          flex: 1,
          minWidth: 0,
          minHeight: 44,
          color: 'var(--color-text)',
          textDecoration: 'none',
        }}
      >
        <SiteIcon url={site.url} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {site.name}
        </span>
      </a>
      {onDelete && (
        <Button variant="ghost" type="button" onClick={onDelete} aria-label={deleteLabel}>
          <Trash2 size={20} aria-hidden="true" />
        </Button>
      )}
    </li>
  );
}
