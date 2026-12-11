import { describe, expect, it } from 'vitest';
import { normalizeArabic, searchAyat } from '../services/quranSearch';
import type { HafsAyahRow } from '../types/moshaf.types';

function makeRow(overrides: Partial<HafsAyahRow> = {}): HafsAyahRow {
  return {
    id: 1,
    jozz: 1,
    page: 1,
    sura_no: 1,
    sura_name_ar: 'الفاتحة',
    aya_no: 1,
    aya_text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    aya_text_emlaey: 'بسم الله الرحمن الرحيم',
    ...overrides,
  };
}

describe('normalizeArabic', () => {
  it('strips diacritics and tatweel', () => {
    expect(normalizeArabic('بِسْمِ اللَّهِ')).toBe('بسم الله');
    expect(normalizeArabic('سـلام')).toBe('سلام');
  });

  it('unifies alef/hamza forms and taa marbuta / alef maqsura', () => {
    expect(normalizeArabic('أحمد إبراهيم آمنة')).toBe('احمد ابراهيم امنه');
    expect(normalizeArabic('الصلاة')).toBe('الصلاه');
    expect(normalizeArabic('موسى')).toBe('موسي');
  });
});

describe('searchAyat', () => {
  const rows = [
    makeRow({ id: 1, aya_text_emlaey: 'بسم الله الرحمن الرحيم', sura_no: 1, aya_no: 1, page: 1 }),
    makeRow({
      id: 2,
      aya_text_emlaey: 'الله نور السماوات والأرض',
      sura_no: 24,
      aya_no: 35,
      page: 354,
      sura_name_ar: 'النور',
    }),
    makeRow({
      id: 3,
      aya_text_emlaey: 'اهدنا الصراط المستقيم',
      sura_no: 1,
      aya_no: 6,
      page: 1,
      sura_name_ar: 'الفاتحة',
    }),
  ];

  it('finds matches and maps them to sura/ayah/page', () => {
    const outcome = searchAyat(rows, 'الله');
    expect(outcome.tooShort).toBe(false);
    expect(outcome.total).toBe(2);
    expect(outcome.results[0]).toEqual({
      sura: 1,
      ayah: 1,
      page: 1,
      suraNameAr: 'الفاتحة',
      text: 'بسم الله الرحمن الرحيم',
    });
  });

  it('matches with diacritics in the query', () => {
    expect(searchAyat(rows, 'اللَّهِ').total).toBe(2);
  });

  it('matches alef variants in the query', () => {
    expect(searchAyat(rows, 'أهدنا').total).toBe(1);
  });

  it('returns an empty outcome for a query under 3 letters', () => {
    const outcome = searchAyat(rows, 'ال');
    expect(outcome.tooShort).toBe(true);
    expect(outcome.total).toBe(0);
    expect(outcome.results).toEqual([]);
  });

  it('returns an empty outcome when nothing matches', () => {
    const outcome = searchAyat(rows, 'زكاة');
    expect(outcome.tooShort).toBe(false);
    expect(outcome.total).toBe(0);
  });

  it('caps rendered results at 100 while reporting the real total', () => {
    const many = Array.from({ length: 150 }, (_, i) =>
      makeRow({ id: i + 1, aya_no: i + 1, aya_text_emlaey: `آية فيها كلمة السلام ${i}` }),
    );
    const outcome = searchAyat(many, 'السلام');
    expect(outcome.total).toBe(150);
    expect(outcome.results).toHaveLength(100);
  });
});
