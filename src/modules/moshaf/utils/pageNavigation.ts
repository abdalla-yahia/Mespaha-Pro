/**
 * التنقّل بين صفحات المصحف — دوال نقية قابلة للاختبار.
 * كل الحدود مضبوطة على 1..604؛ لا صفحة خارج النطاق تخرج من هنا أبدًا.
 * اتجاه القراءة RTL: السهم الأيسر = الصفحة التالية، والأيمن = السابقة.
 */
import { FIRST_PAGE, LAST_PAGE } from '../constants/moshaf';
import { JUZ_INDEX } from '../data/juz';
import { SURA_INDEX } from '../data/suras';
import type { JuzInfo, SuraInfo } from '../types/moshaf.types';

/** يقصّ رقم صفحة إلى النطاق الصحيح 1..604 (ويحوّل غير الرقم إلى 1). */
export function clampPage(page: number): number {
  if (!Number.isFinite(page)) return FIRST_PAGE;
  return Math.min(LAST_PAGE, Math.max(FIRST_PAGE, Math.floor(page)));
}

export type PageJumpError = 'empty' | 'not-a-number' | 'out-of-range';

export type PageJumpResult =
  | { valid: true; page: number }
  | { valid: false; error: PageJumpError };

/** يحوّل الأرقام العربية المشرقية (٠-٩) والفارسية (۰-۹) إلى لاتينية. */
export function toLatinDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x6f0));
}

/**
 * يتحقّق من إدخال قفزة صفحة (حقل "اذهب إلى صفحة") قبل أي تنقّل:
 * فارغ، أو ليس رقمًا، أو خارج 1..604 — بلا قصّ صامت؛ المتصل يعرض
 * رسالة عربية مقابلة لسبب الرفض. الكسور تُقبل وتُقصّ للأسفل (12.5 ← 12).
 */
export function parsePageJump(raw: string | number): PageJumpResult {
  const text = typeof raw === 'number' ? String(raw) : toLatinDigits(raw).trim();
  if (text === '') return { valid: false, error: 'empty' };
  const value = Number(text);
  if (!Number.isFinite(value)) return { valid: false, error: 'not-a-number' };
  const page = Math.floor(value);
  if (page < FIRST_PAGE || page > LAST_PAGE) return { valid: false, error: 'out-of-range' };
  return { valid: true, page };
}

/** الصفحة التالية، أو null عند آخر صفحة. */
export function nextPage(page: number): number | null {
  const clamped = clampPage(page);
  return clamped >= LAST_PAGE ? null : clamped + 1;
}

/** الصفحة السابقة، أو null عند أول صفحة. */
export function prevPage(page: number): number | null {
  const clamped = clampPage(page);
  return clamped <= FIRST_PAGE ? null : clamped - 1;
}

/**
 * أول صفحة في الانتشار التالي، أو null عند آخر انتشار.
 *
 * على الشاشات الضيقة الانتشار صفحة واحدة فيساوي `nextPage`. وعلى
 * الواسعة الانتشار صفحتان [فردية، زوجية]، فـ "التالي" يقلب الانتشار
 * كاملًا (1→3→5…) لا الصفحة مفردة: الانتقال 1→2 كان يترك الانتشار
 * [1، 2] كما هو، فلا تتغير التسمية ولا الصورة رغم أن الحالة تقدّمت
 * إلى `?page=2` — نصف نقرات "التالي" بلا أي أثر مرئي (عيب Fix1).
 */
export function nextSpreadPage(page: number, isWide: boolean): number | null {
  if (!isWide) return nextPage(page);
  const clamped = clampPage(page);
  const start = clamped % 2 === 1 ? clamped : clamped - 1;
  const target = start + 2;
  return target > LAST_PAGE - 1 ? null : target;
}

/**
 * أول صفحة في الانتشار السابق، أو null عند أول انتشار.
 * على الواسعة: من داخل أول انتشار [1، 2] لا انتشار سابق (حتى من
 * الصفحة 2 — فالرجوع إلى 1 لا يغيّر شيئًا مرئيًا)، فيتعطّل "السابق".
 */
export function prevSpreadPage(page: number, isWide: boolean): number | null {
  if (!isWide) return prevPage(page);
  const clamped = clampPage(page);
  const start = clamped % 2 === 1 ? clamped : clamped - 1;
  const target = start - 2;
  return target < FIRST_PAGE ? null : target;
}

export function isFirstPage(page: number): boolean {
  return clampPage(page) <= FIRST_PAGE;
}

export function isLastPage(page: number): boolean {
  return clampPage(page) >= LAST_PAGE;
}

/** اسم ملف صورة الصفحة في Hafs2: `0001.jpg` … `0604.jpg`. */
export function formatPageFile(page: number): string {
  return `${String(clampPage(page)).padStart(4, '0')}.jpg`;
}

/** السورة التي تبدأ فيها الصفحة أو تحتويها (آخر سورة بدأت قبل الصفحة أو عليها). */
export function suraForPage(page: number, index: readonly SuraInfo[] = SURA_INDEX): SuraInfo {
  const clamped = clampPage(page);
  let found = index[0] as SuraInfo;
  for (const sura of index) {
    if (sura.startPage > clamped) break;
    found = sura;
  }
  return found;
}

/** صفحة بداية سورة برقمها (1..114). */
export function pageForSura(suraId: number): number {
  const clamped = Math.min(114, Math.max(1, Math.floor(suraId) || 1));
  return (SURA_INDEX[clamped - 1] as SuraInfo).startPage;
}

/** الجزء الذي تنتمي إليه الصفحة (1..30). */
export function juzForPage(page: number): number {
  const clamped = clampPage(page);
  let found = 1;
  for (const juz of JUZ_INDEX) {
    if (juz.startPage > clamped) break;
    found = juz.number;
  }
  return found;
}

/** صفحة بداية جزء برقمه (1..30). */
export function pageForJuz(juzNumber: number): number {
  const clamped = Math.min(30, Math.max(1, Math.floor(juzNumber) || 1));
  return (JUZ_INDEX[clamped - 1] as JuzInfo).startPage;
}

/**
 * صفحات الانتشار المعروض: صفحة واحدة على الشاشات الضيقة، وصفحتان على
 * الواسعة (≥1024px). في كتاب RTL الصفحة الفردية على اليمين والزوجية على
 * اليسار، فالانتشار هو [فردية، زوجية] بترتيب القراءة: [الأولى، الثانية].
 * الصفحة 604 الأخيرة تُعرض مع 603؛ والصفحة 1 مع 2.
 */
export function spreadPages(page: number, isWide: boolean): number[] {
  const clamped = clampPage(page);
  if (!isWide) return [clamped];
  const start = clamped % 2 === 1 ? clamped : clamped - 1;
  const first = Math.min(start, LAST_PAGE - 1);
  return [first, first + 1];
}

export type KeyboardAction = 'next' | 'prev' | 'first' | 'last' | 'toggle-play' | 'close-search';

/**
 * يترجم مفتاح لوحة مفاتيح إلى إجراء تنقّل. في RTL السهم الأيسر يقدّم
 * الصفحة (اتجاه القراءة) والأيمن يرجعها؛ المسافة تشغّل/توقف التلاوة
 * (يستثنيها المستدعي عندما يكون التركيز داخل حقل إدخال).
 */
export function keyboardAction(key: string): KeyboardAction | null {
  switch (key) {
    case 'ArrowLeft':
      return 'next';
    case 'ArrowRight':
      return 'prev';
    case 'Home':
      return 'first';
    case 'End':
      return 'last';
    case ' ':
      return 'toggle-play';
    case 'Escape':
      return 'close-search';
    default:
      return null;
  }
}
