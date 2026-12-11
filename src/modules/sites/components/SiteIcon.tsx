import { useState } from 'react';
import { Globe } from 'lucide-react';

export type SiteIconProps = {
  /** Site URL — its origin's `/favicon.ico` is used, as the legacy code did. */
  url: string;
};

/**
 * A site's favicon, with a Lucide globe fallback when the favicon fails
 * to load (no external image host is ever required for the UI itself).
 */
export function SiteIcon({ url }: SiteIconProps) {
  const [failed, setFailed] = useState(false);
  let favicon = '';
  try {
    favicon = `${new URL(url).origin}/favicon.ico`;
  } catch {
    favicon = '';
  }

  if (failed || favicon === '') {
    return <Globe size={28} aria-hidden="true" />;
  }
  return (
    <img
      src={favicon}
      alt=""
      width={28}
      height={28}
      loading="lazy"
      onError={() => setFailed(true)}
      style={{ objectFit: 'contain' }}
    />
  );
}
