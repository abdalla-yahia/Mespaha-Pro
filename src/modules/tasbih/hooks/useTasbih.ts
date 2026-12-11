import { useCallback, useMemo } from 'react';
import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { useTasbihStore } from '../store/tasbihStore';
import { DHIKR_PHRASES } from '../data/phrases';
import type { DhikrPhrase } from '../types/tasbih.types';
import { createTranslator, type Locale } from '../utils/translate';
import { speakDhikr } from '../utils/speakDhikr';

/**
 * Controller hook for the tasbih module (rules 02 §3, 03 §3): the single
 * place that owns the counter state. It wraps the Zustand store, adds the
 * i18n label (`الاسم = العدد`) and the "no saved count" notice text, and
 * the speech side effect on phrase selection, and returns ONE named object
 * — no scattered `useState`s in the components.
 *
 * The notice flag lives in the store, not in this hook's local state:
 * the restore button (in `TasbihActions`) and the notice (in
 * `TasbihCounter`) are different components calling this hook separately,
 * so hook-local state would be set in one instance and read in another.
 *
 * Design note (existing, unchanged): the label shows the SAVED count for
 * the current dhikr while the big circle shows the LIVE count. That split
 * is the legacy design; the hook preserves it faithfully.
 */
export function useTasbih(locale: Locale = 'ar') {
  const t = useMemo(() => createTranslator(locale === 'en' ? en : ar), [locale]);
  const count = useTasbihStore((s) => s.count);
  const currentDhikr = useTasbihStore((s) => s.currentDhikr);
  const saved = useTasbihStore((s) => s.saved);
  const labelValue = useTasbihStore((s) => s.labelValue);
  const accent = useTasbihStore((s) => s.accent);
  const restoreFailed = useTasbihStore((s) => s.restoreFailed);

  const increment = useCallback(() => {
    useTasbihStore.getState().increment();
  }, []);

  const save = useCallback(() => {
    useTasbihStore.getState().save();
  }, []);

  const restore = useCallback(() => {
    useTasbihStore.getState().restore();
  }, []);

  const startNewDhikr = useCallback(() => {
    useTasbihStore.getState().startNewDhikr();
  }, []);

  const selectPhrase = useCallback((phrase: DhikrPhrase) => {
    useTasbihStore.getState().selectPhrase(phrase);
    speakDhikr(phrase.text);
  }, []);

  const confirmReset = useCallback(() => {
    useTasbihStore.getState().confirmReset();
  }, []);

  return {
    count,
    currentDhikr,
    savedCount: saved[currentDhikr] ?? 0,
    labelValue,
    label: t('tasbih.label', { name: currentDhikr, count: labelValue }),
    accent,
    notice: restoreFailed ? t('tasbih.messages.noSaved') : null,
    phrases: DHIKR_PHRASES,
    increment,
    save,
    restore,
    startNewDhikr,
    selectPhrase,
    confirmReset,
  };
}

export type TasbihController = ReturnType<typeof useTasbih>;
