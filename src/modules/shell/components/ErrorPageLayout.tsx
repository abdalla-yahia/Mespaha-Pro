import type { ReactNode } from 'react';
import { THEME } from '../constants/theme';

export type ErrorPageLayoutProps = {
  /** Big status code or symbol, e.g. `404` or an icon. */
  code: ReactNode;
  title: string;
  body: string;
  children?: ReactNode;
};

/**
 * Shared layout for the designed error pages (rule 03 §10): the project's
 * emerald / gold / cream language, never a framework default. Human copy:
 * what happened, what to do next, and a way to recover.
 */
export function ErrorPageLayout({ code, title, body, children }: ErrorPageLayoutProps) {
  // بلا <main> هنا: <main id="main-content"> الوحيد يملكه AppLayout؛
  // هذا التخطيط يُرسم داخلها دائمًا (404/500/أوفلاين).
  return (
    <div
      aria-labelledby="error-page-title"
      style={{
        // متغيرات CSS دلالية (tokens.css) لا THEME.paper/ink/muted
        // الثابتة — نفس عيب AppLayout في الوضع الداكن.
        background: 'var(--color-bg)',
        color: 'var(--color-text)',
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '2rem 1rem',
        gap: '0.75rem',
      }}
    >
      <p
        aria-hidden="true"
        style={{
          margin: 0,
          fontSize: '3rem',
          fontWeight: 800,
          color: THEME.emerald,
          borderBottom: `3px solid ${THEME.gold}`,
          paddingBottom: '0.25rem',
        }}
      >
        {code}
      </p>
      <h1 id="error-page-title" style={{ margin: 0 }}>
        {title}
      </h1>
      <p style={{ margin: 0, maxWidth: 480, color: 'var(--color-text-muted)' }}>{body}</p>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {children}
      </div>
    </div>
  );
}
