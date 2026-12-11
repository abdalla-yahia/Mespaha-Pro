import { useState } from 'react';
import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { ErrorBoundary } from './ErrorBoundary';
import { Footer } from './Footer';
import { Header } from './Header';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import ServerErrorPage from '../pages/ServerErrorPage';
import { createTranslator } from '../utils/translate';
import { THEME } from '../constants/theme';
import type { AppLayoutProps } from '../types/shell.types';
import { useLocale } from '@/shared/i18n';

/**
 * Public layout of the shell module (replaces the foundation placeholder):
 * skip link, header (brand + nav + Google search), an offline banner when
 * the browser is offline, the page inside the global error boundary, and
 * the footer with social links. `children` render inside `<main>`.
 */
export function AppLayout({ children, locale }: AppLayoutProps) {
  const globalLocale = useLocale();
  const effectiveLocale = locale ?? globalLocale;
  const t = createTranslator(effectiveLocale === 'en' ? en : ar);
  const online = useOnlineStatus();
  const [skipFocused, setSkipFocused] = useState(false);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        // متغيرات CSS دلالية (tokens.css) لا THEME.paper/ink الثابتان:
        // THEME.paper كريمي ثابت كان يغطّي `body` الداكن في الوضع
        // الداكن فتبقى الصفحة فاتحة بينما المكونات تتبدل للداكن
        // ("ثقب أسود" حول قرص العدّاد). المتغير يتبع `data-theme`.
        background: 'var(--color-bg)',
        color: 'var(--color-text)',
      }}
    >
      <a
        href="#main-content"
        onFocus={() => setSkipFocused(true)}
        onBlur={() => setSkipFocused(false)}
        style={{
          position: 'absolute',
          top: skipFocused ? 0 : '-100px',
          insetInlineStart: 0,
          zIndex: 200,
          background: THEME.emeraldDark,
          color: '#FFFFFF',
          padding: '0.75rem 1rem',
        }}
      >
        {t('shell.skip')}
      </a>
      <Header
        appName={t('shell.appName')}
        navLabel={t('shell.nav.label')}
        navLabels={{
          home: t('shell.nav.home'),
          moshaf: t('shell.nav.moshaf'),
          films: t('shell.nav.films'),
        }}
        searchLabel={t('shell.search.label')}
        themeLabels={{
          toDark: t('shell.theme.toDark'),
          toLight: t('shell.theme.toLight'),
        }}
      />
      {!online && (
        <div
          role="alert"
          style={{
            background: THEME.danger,
            color: '#FFFFFF',
            textAlign: 'center',
            padding: '0.5rem 1rem',
            fontWeight: 700,
          }}
        >
          {t('shell.offlineBanner')}
        </div>
      )}
      {/* tabindex="-1" lets the skip link move keyboard focus to <main>
          (a plain anchor jump only scrolls); added by the E2E agent as a
          Phase 1 integration fix for the a11y gate (rule 03 §7). */}
      <main id="main-content" tabIndex={-1} style={{ flex: 1, minWidth: 0 }}>
        <ErrorBoundary fallback={<ServerErrorPage locale={effectiveLocale} />}>
          {/*
            حاوية الصفحة الوحيدة: قبلها كان محتوى <main> بلا أي حشوة أو
            حدّ أقصى، فالتصق كل سطر بالحافة اليمنى (بداية RTL) وقُصّت
            أوائل الحروف عند أي فرق في مقاييس الخط/شريط التمرير، ولم
            يكشف التمرير الأفقي شيئًا بسبب `overflow-x: clip` العام.
            الحاوية توسّط العمود وتترك حشوة منطقية من كل جهة.
          */}
          <div
            style={{
              width: '100%',
              maxWidth: 1120,
              marginInline: 'auto',
              paddingInline: '1rem',
              paddingBlock: '1.5rem',
              boxSizing: 'border-box',
            }}
          >
            {children}
          </div>
        </ErrorBoundary>
      </main>
      <Footer
        tagline={t('shell.footer.tagline')}
        socialLabel={t('shell.footer.socialLabel')}
        copyright={t('shell.footer.copyright')}
        rights={t('shell.footer.rights')}
      />
    </div>
  );
}
