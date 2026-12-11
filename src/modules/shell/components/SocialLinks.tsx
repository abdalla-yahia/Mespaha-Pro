import { ExternalLink } from 'lucide-react';
import { SOCIAL_LINKS } from '../data/socialLinks';

export type SocialLinksProps = {
  /** Accessible label for the list. */
  label: string;
};

/** Footer social links — text links, no brand icons (Lucide dropped them). */
export function SocialLinks({ label }: SocialLinksProps) {
  return (
    <ul
      aria-label={label}
      style={{
        listStyle: 'none',
        margin: 0,
        padding: 0,
        display: 'flex',
        gap: '0.25rem',
        flexWrap: 'wrap',
      }}
    >
      {SOCIAL_LINKS.map((link) => (
        <li key={link.id}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              minHeight: 44,
              padding: '0 0.75rem',
              color: '#FFFFFF',
              textDecoration: 'none',
            }}
          >
            {link.name}
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
