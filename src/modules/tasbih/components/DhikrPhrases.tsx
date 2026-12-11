import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { useTasbih } from '../hooks/useTasbih';
import { createTranslator, type Locale } from '../utils/translate';
import { useLocale } from '@/shared/i18n';

export type DhikrPhrasesProps = {
  locale?: Locale;
};

/**
 * The dhikr phrase buttons (the legacy `<aside>` `.tasbeh` list). Selecting
 * one retargets the counter actions to that phrase, shows its saved count
 * in the label, and speaks the phrase aloud. The pressed phrase is marked
 * with `aria-pressed`; buttons are real `<button>`s — never `div onClick`.
 */
export function DhikrPhrases({ locale }: DhikrPhrasesProps) {
  const globalLocale = useLocale();
  const effectiveLocale = locale ?? globalLocale;
  const t = createTranslator(effectiveLocale === 'en' ? en : ar);
  const { phrases, currentDhikr, selectPhrase } = useTasbih(effectiveLocale);

  return (
    <section aria-labelledby="tasbih-phrases-title">
      <h2 id="tasbih-phrases-title">{t('tasbih.phrases.title')}</h2>
      <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
        {phrases.map((phrase) => (
          <li key={phrase.text}>
            <button
              type="button"
              aria-pressed={currentDhikr === phrase.text}
              onClick={() => selectPhrase(phrase)}
              className="min-h-11 min-w-11 rounded-button border border-border-strong bg-surface px-4 py-2 font-bold text-text shadow-xs transition-colors duration-(--duration-base) ease-(--ease-standard) hover:bg-bg-subtle aria-pressed:border-primary aria-pressed:bg-primary-soft aria-pressed:text-primary-ink"
            >
              {phrase.text}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
