/**
 * البحث النصي في القرآن — نفس سلوك النسخة القديمة (بحث في النص الإملائي
 * `aya_text_emlaey` من `Quran-hafs.json`) مع تطبيع عربي حتى يجد المستخدم
 * الكلمة بهمزة أو بلا همزة، بتشكيل أو بلا تشكيل.
 * التعقيد O(n) على 6236 آية — مسح خطي واحد، بلا فهرس معقّد.
 */
import type { HafsAyahRow, QuranSearchResult } from '../types/moshaf.types';
import { SEARCH_MAX_RENDERED, SEARCH_MIN_LENGTH } from '../constants/moshaf';

/**
 * تطبيع عربي للمقارنة فقط (لا يغيّر النص المعروض):
 * تشكيل وتطويل يُحذفان، وأشكال الألف والهمزة والتاء المربوطة والألف المقصورة توحَّد.
 */
export function normalizeArabic(text: string): string {
  return text
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export type QuranSearchOutcome = {
  /** النتائج المعروضة (مقصوصة على SEARCH_MAX_RENDERED). */
  results: QuranSearchResult[];
  /** العدد الإجمالي للمطابقات قبل القصّ. */
  total: number;
  /** true عندما كان الاستعلام أقصر من الحد الأدنى. */
  tooShort: boolean;
};

/** يبحث في صفوف hafs عن الاستعلام؛ يعيد النتائج مرتبة بترتيب المصحف. */
export function searchAyat(rows: readonly HafsAyahRow[], query: string): QuranSearchOutcome {
  const normalized = normalizeArabic(query);
  if (normalized.length < SEARCH_MIN_LENGTH) {
    return { results: [], total: 0, tooShort: true };
  }
  const matches: QuranSearchResult[] = [];
  for (const row of rows) {
    if (normalizeArabic(row.aya_text_emlaey).includes(normalized)) {
      matches.push({
        sura: row.sura_no,
        ayah: row.aya_no,
        page: row.page,
        suraNameAr: row.sura_name_ar,
        text: row.aya_text_emlaey,
      });
    }
  }
  return {
    results: matches.slice(0, SEARCH_MAX_RENDERED),
    total: matches.length,
    tooShort: false,
  };
}
