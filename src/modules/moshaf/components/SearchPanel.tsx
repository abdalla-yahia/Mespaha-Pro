/**
 * لوحة البحث في القرآن — في تدفق الصفحة العادي بين الشريط والقارئ،
 * لا تغطي أبدًا زرّي السابق/التالي (إصلاح العيب الموثّق في تقرير المراجعة
 * §9.6: لوحة النتائج القديمة كانت تغطيهما حتى تُغلق). النتيجة تنقل
 * للصفحة وتبدأ التلاوة من الآية (سلوك النسخة القديمة).
 */
import { useMemo, useState } from 'react';
import { SEARCH_MAX_RENDERED, SEARCH_MIN_LENGTH } from '../constants/moshaf';
import { searchAyat } from '../services/quranSearch';
import type { HafsAyahRow, QuranSearchResult } from '../types/moshaf.types';

export type SearchPanelProps = {
  hafsRows: readonly HafsAyahRow[] | null;
  hafsLoading: boolean;
  hafsError: boolean;
  t: (key: string, vars?: Record<string, string | number>) => string;
  onSelectResult: (result: QuranSearchResult) => void;
  onClose: () => void;
};

export function SearchPanel({
  hafsRows,
  hafsLoading,
  hafsError,
  t,
  onSelectResult,
  onClose,
}: SearchPanelProps) {
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');

  const outcome = useMemo(() => {
    if (submitted === '' || hafsRows === null) return null;
    return searchAyat(hafsRows, submitted);
  }, [hafsRows, submitted]);

  return (
    <section className="moshaf-search-panel" aria-label={t('moshaf.search.title')}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(query.trim());
        }}
      >
        <label htmlFor="moshaf-search-input">{t('moshaf.search.title')}</label>
        <input
          id="moshaf-search-input"
          type="search"
          value={query}
          minLength={SEARCH_MIN_LENGTH}
          maxLength={150}
          placeholder={t('moshaf.search.placeholder')}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit">{t('moshaf.search.button')}</button>
        <button type="button" onClick={onClose}>
          {t('moshaf.search.close')}
        </button>
      </form>

      <div aria-live="polite">
        {hafsLoading && <p role="status">{t('moshaf.search.indexLoading')}</p>}
        {hafsError && <p role="alert">{t('moshaf.search.indexFailed')}</p>}
        {outcome !== null && outcome.tooShort && <p>{t('moshaf.search.minLength')}</p>}
        {outcome !== null && !outcome.tooShort && (
          <>
            <p role="status">
              {t('moshaf.search.resultsCount', { total: outcome.total })}
              {outcome.total > SEARCH_MAX_RENDERED &&
                ` — ${t('moshaf.search.shownNote', { shown: SEARCH_MAX_RENDERED })}`}
            </p>
            {outcome.total === 0 ? (
              <p>{t('moshaf.search.noResults', { query: submitted })}</p>
            ) : (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {outcome.results.map((result) => (
                  <li key={`${result.sura}:${result.ayah}`}>
                    <button
                      type="button"
                      className="moshaf-search-result"
                      onClick={() => onSelectResult(result)}
                      aria-label={t('moshaf.search.resultLabel', {
                        sura: result.suraNameAr,
                        ayah: result.ayah,
                        page: result.page,
                      })}
                    >
                      {result.text}
                      {' ۝ '}
                      {result.ayah}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  );
}
