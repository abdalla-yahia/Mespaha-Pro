import { describe, expect, it } from 'vitest';
import {
  hafsAyahRowSchema,
  hafsIndexSchema,
  tafseerEntrySchema,
  tafseerSchema,
} from '../schemas/moshaf.schema';

const validHafsRow = {
  id: '1',
  jozz: '1',
  page: '1',
  sura_no: '1',
  sura_name_ar: 'الفاتحة',
  aya_no: '1',
  aya_text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  aya_text_emlaey: 'بسم الله الرحمن الرحيم',
};

describe('hafsAyahRowSchema — Quran-hafs.json rows', () => {
  it('parses a row and coerces string numbers to numbers', () => {
    const parsed = hafsAyahRowSchema.parse(validHafsRow);
    expect(parsed).toEqual({
      id: 1,
      jozz: 1,
      page: 1,
      sura_no: 1,
      sura_name_ar: 'الفاتحة',
      aya_no: 1,
      aya_text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      aya_text_emlaey: 'بسم الله الرحمن الرحيم',
    });
  });

  it('rejects a page outside 1..604', () => {
    expect(hafsAyahRowSchema.safeParse({ ...validHafsRow, page: '605' }).success).toBe(false);
    expect(hafsAyahRowSchema.safeParse({ ...validHafsRow, page: '0' }).success).toBe(false);
  });

  it('rejects a row without the plain-text ayah (search needs it)', () => {
    const { aya_text_emlaey: _removed, ...withoutText } = validHafsRow;
    expect(hafsAyahRowSchema.safeParse(withoutText).success).toBe(false);
  });
});

describe('hafsIndexSchema — the whole index must be exactly 6236 rows', () => {
  it('accepts 6236 valid rows', () => {
    const rows = Array.from({ length: 6236 }, (_, i) => ({ ...validHafsRow, id: String(i + 1) }));
    expect(hafsIndexSchema.parse(rows)).toHaveLength(6236);
  });

  it('rejects a truncated index', () => {
    const rows = Array.from({ length: 6235 }, (_, i) => ({ ...validHafsRow, id: String(i + 1) }));
    expect(hafsIndexSchema.safeParse(rows).success).toBe(false);
  });
});

describe('tafseerEntrySchema / tafseerSchema', () => {
  const validEntry = { number: 1, aya: 1, text: 'تفسير الآية الأولى من الفاتحة.' };

  it('parses a valid entry', () => {
    expect(tafseerEntrySchema.parse(validEntry)).toEqual(validEntry);
  });

  it('rejects an entry without text', () => {
    expect(tafseerEntrySchema.safeParse({ number: 1, aya: 1 }).success).toBe(false);
  });

  it('accepts exactly 6236 entries', () => {
    const entries = Array.from({ length: 6236 }, (_, i) => ({ ...validEntry, aya: i + 1 }));
    expect(tafseerSchema.parse(entries)).toHaveLength(6236);
    expect(tafseerSchema.safeParse(entries.slice(0, 100)).success).toBe(false);
  });
});
