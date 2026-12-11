/**
 * أدوات الأحاديث — تحليل السلسلة الخام من data.js القديمة إلى أجزاء:
 * الرقم + نص الحديث + الراوي. المنطق من app.js: الرقم أول 3 أحرف تقريبًا،
 * والنص حتى "رواه"، والراوي من "رواه" حتى النهاية — لكن بتحليل آمن
 * (regex) بدل substring بأرقام ثابتة.
 */
import { HADITHS } from '../data/hadiths';

export type ParsedHadith = {
  readonly number: number;
  readonly text: string;
  readonly narrator: string;
  readonly raw: string;
};

/** "1- عن عمر … رواه البخاري ومسلم" ← {number: 1, text, narrator: "رواه …"}. */
export function parseHadith(raw: string): ParsedHadith | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const numberMatch = trimmed.match(/^(\d+)\s*[-–—]\s*/);
  const number = numberMatch === null ? 0 : Number(numberMatch[1]);
  const withoutNumber = numberMatch === null ? trimmed : trimmed.slice(numberMatch[0].length);
  const narratorIndex = withoutNumber.indexOf('رواه');
  if (narratorIndex === -1) {
    return { number, text: withoutNumber.trim(), narrator: '', raw };
  }
  return {
    number,
    text: withoutNumber.slice(0, narratorIndex).trim(),
    narrator: withoutNumber.slice(narratorIndex).trim(),
    raw,
  };
}

/** حديث عشوائي مختلف عن الحالي إن أمكن — للتبديل كل 10 ثوانٍ. */
export function pickRandomHadith(excludeIndex?: number): {
  hadith: ParsedHadith;
  index: number;
} {
  if (HADITHS.length === 0) {
    throw new Error('لا توجد أحاديث');
  }
  let index = Math.floor(Math.random() * HADITHS.length);
  if (HADITHS.length > 1 && index === excludeIndex) {
    index = (index + 1) % HADITHS.length;
  }
  const parsed = parseHadith(HADITHS[index] ?? '');
  if (parsed === null) {
    throw new Error('تعذّر تحليل الحديث');
  }
  return { hadith: parsed, index };
}
