import { THEME } from '../constants/theme';
import { SocialLinks } from './SocialLinks';

/** Year is computed once at module load, never during render. */
const COPYRIGHT_YEAR = new Date().getFullYear();

export type FooterProps = {
  tagline: string;
  socialLabel: string;
  /** Copyright line, with a `{year}` placeholder. */
  copyright: string;
  /** "جميع الحقوق محفوظة • سياسة الخصوصية • تواصل معنا". */
  rights: string;
};

/**
 * Site footer (mockup style): centred stack — the copyright line in
 * large bold gold, the rights line below it, then the social links.
 * Background is the mockup emerald #0B5D3F like the header.
 */
export function Footer({ tagline, socialLabel, copyright, rights }: FooterProps) {
  return (
    <footer
      style={{
        background: THEME.emerald,
        color: '#FFFFFF',
        padding: '1.25rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.5rem',
        textAlign: 'center',
      }}
    >
      {/*
        العنوان الذهبي 20px عريض (نص كبير: ذهبي #C9A35A على
        زمردي #0B5D3F ≈ 3.1:1، فوق حد 3:1 للنص الكبير).
      */}
      <p style={{ margin: 0, color: THEME.gold, fontSize: '1.25rem', fontWeight: 700 }}>
        {copyright.replace('{year}', String(COPYRIGHT_YEAR))}
      </p>
      <p style={{ margin: 0, color: 'rgba(255, 255, 255, 0.9)' }}>{rights}</p>
      <p style={{ margin: 0, color: 'rgba(255, 255, 255, 0.9)' }}>{tagline}</p>
      <SocialLinks label={socialLabel} />
    </footer>
  );
}
