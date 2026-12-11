import { Link } from 'react-router-dom';
import { Button } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { ErrorPageLayout } from '../components/ErrorPageLayout';
import { createTranslator } from '../utils/translate';
import { THEME } from '../constants/theme';
import type { ErrorPageProps } from '../types/shell.types';
import { useLocale } from '@/shared/i18n';

/** Designed 500 page — the fallback of the global + per-route boundaries. */
export default function ServerErrorPage({ locale }: ErrorPageProps) {
  const globalLocale = useLocale();
  const effectiveLocale = locale ?? globalLocale;
  const t = createTranslator(effectiveLocale === 'en' ? en : ar);
  return (
    <ErrorPageLayout
      code="500"
      title={t('shell.serverError.title')}
      body={t('shell.serverError.body')}
    >
      <Button variant="primary" type="button" onClick={() => window.location.reload()}>
        {t('shell.serverError.retry')}
      </Button>
      <Link
        to={ROUTES.home}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          minHeight: 44,
          padding: '0 1.25rem',
          color: THEME.emeraldDark,
          borderRadius: 8,
          textDecoration: 'none',
        }}
      >
        {t('shell.serverError.backHome')}
      </Link>
    </ErrorPageLayout>
  );
}
