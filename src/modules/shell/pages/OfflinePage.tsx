import { Link } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import { Button } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { ErrorPageLayout } from '../components/ErrorPageLayout';
import { createTranslator } from '../utils/translate';
import { THEME } from '../constants/theme';
import type { ErrorPageProps } from '../types/shell.types';
import { useLocale } from '@/shared/i18n';

/** Designed offline page — shown when the browser reports no connection. */
export default function OfflinePage({ locale }: ErrorPageProps) {
  const globalLocale = useLocale();
  const effectiveLocale = locale ?? globalLocale;
  const t = createTranslator(effectiveLocale === 'en' ? en : ar);
  return (
    <ErrorPageLayout
      code={<WifiOff size={48} aria-hidden="true" />}
      title={t('shell.offline.title')}
      body={t('shell.offline.body')}
    >
      <Button variant="primary" type="button" onClick={() => window.location.reload()}>
        {t('shell.offline.retry')}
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
        {t('shell.offline.backHome')}
      </Link>
    </ErrorPageLayout>
  );
}
