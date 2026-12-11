import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { useFilms } from '../hooks/useFilms';
import { FilmPlayer } from '../components/FilmPlayer';
import { FilmSelector } from '../components/FilmSelector';
import { createTranslator } from '../utils/translate';
import type { FilmsPageProps } from '../types/films.types';
import { useLocale } from '@/shared/i18n';

/**
 * Public page of the films module: the Quran-story video list + player,
 * ported from the legacy `Films/` page (43 stories hosted on archive.org).
 */
export function FilmsPage({ locale }: FilmsPageProps) {
  const globalLocale = useLocale();
  const effectiveLocale = locale ?? globalLocale;
  const t = createTranslator(effectiveLocale === 'en' ? en : ar);
  const { state, selectFilm, markFailed } = useFilms();
  const selectedFile = state.status === 'idle' ? '' : state.file;

  // بلا <main> هنا: <main id="main-content"> الوحيد يملكه AppLayout.
  return (
    <div aria-labelledby="films-page-title">
      <h1 id="films-page-title">{t('films.title')}</h1>
      <FilmSelector
        value={selectedFile}
        onSelect={selectFilm}
        placeholder={t('films.selectPlaceholder')}
        label={t('films.selectLabel')}
      />
      <FilmPlayer
        state={state}
        onError={markFailed}
        loadErrorMessage={t('films.messages.loadFailed')}
        emptyMessage={t('films.messages.empty')}
      />
    </div>
  );
}

export default FilmsPage;
