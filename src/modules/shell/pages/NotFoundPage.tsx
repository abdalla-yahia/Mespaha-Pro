import { Link } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { ErrorPageLayout } from '../components/ErrorPageLayout';
import { createTranslator } from '../utils/translate';
import { THEME } from '../constants/theme';
import type { ErrorPageProps } from '../types/shell.types';
import { useLocale } from '@/shared/i18n';

/** Designed 404 page — no stack trace, no framework default. */
export default function NotFoundPage({ locale }: ErrorPageProps) {
  const globalLocale = useLocale();
  const effectiveLocale = locale ?? globalLocale;
  const t = createTranslator(effectiveLocale === 'en' ? en : ar);
  return (
    <ErrorPageLayout code="404" title={t('shell.notFound.title')} body={t('shell.notFound.body')}>
      <Link
        to={ROUTES.home}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          minHeight: 44,
          padding: '0 1.25rem',
          background: THEME.emerald,
          color: '#FFFFFF',
          borderRadius: 8,
          textDecoration: 'none',
        }}
      >
        {t('shell.notFound.backHome')}
      </Link>
    </ErrorPageLayout>
  );
}
