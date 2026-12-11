import type { DhikrPhrase } from '../types/tasbih.types';

/**
 * Dhikr phrases from the legacy page (`mespaha-review/index.html`, the
 * `.tasbeh` buttons), with their `data-tas` accent colours. Texts are copied
 * verbatim, except one cleanup: the legacy markup for "الصلاة على النبي"
 * carried stray leading diacritics (`ِ ّاَلصلاةُ…`) — normalised to the
 * readable phrase. Phrase texts double as the legacy storage keys, so they
 * must stay exactly as users may already have them saved.
 */
export const DHIKR_PHRASES: readonly DhikrPhrase[] = [
  { text: 'سُبْحَانَ اللهُ', accent: '#81d4fa' },
  { text: 'الْحَمدُ للهِ', accent: '#29b6f6' },
  { text: 'لا إلهَ إلّا اللهُ', accent: '#e1bee7' },
  { text: 'اللهُ أكبَرْ', accent: '#b2dfdb' },
  { text: 'لا حولَ ولا قوةَ إلّا باللهِ', accent: '#ffccbc' },
  { text: 'أستغفِرُ اللهَ', accent: '#bcaaa4' },
  { text: 'الصلاةُ على النبي', accent: '#bcaaa4' },
  { text: 'لا إلهَ إلا اللهُ وَحّدَهُ لا شريكَ لَهُ', accent: '#bcaaa4' },
  { text: 'لا إلهَ إلا أنتَ سُبحانكَ إني كُنتُ مِنَ الظالمين', accent: '#bcaaa4' },
];
