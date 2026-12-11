/**
 * الوصول إلى أصول المصحف المنسوخة وقت البناء (صور + JSON) — الطبقة الوحيدة
 * التي تعرف عناوين الشبكة. كل دالة تقبل `fetch` محقونًا لتكون قابلة للاختبار.
 * عند غياب الأصول لا صفحة بيضاء: تُرمى `MoshafAssetsError` برسالة عربية
 * يعرضها القارئ مع زر إعادة المحاولة.
 */
import { buildHafsIndexUrl, buildPageImageUrl, buildTafseerUrl } from '../constants/assets';
import type { AssetUrlOptions } from '../constants/assets';
import { FIRST_PAGE } from '../constants/moshaf';
import { hafsIndexSchema, tafseerSchema } from '../schemas/moshaf.schema';
import type { HafsAyahRow, TafsirEntry } from '../types/moshaf.types';

export class MoshafAssetsError extends Error {
  readonly causeCode: 'missing' | 'network' | 'invalid';
  constructor(message: string, causeCode: 'missing' | 'network' | 'invalid') {
    super(message);
    this.name = 'MoshafAssetsError';
    this.causeCode = causeCode;
  }
}

type FetchFn = typeof fetch;

/** يتحقق من وجود صورة صفحة عبر تحميلها (يعمل في التطوير والإنتاج معًا). */
export function probePageImage(
  page: number,
  options: AssetUrlOptions = {},
  imageFactory: () => HTMLImageElement = () => new Image(),
): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = imageFactory();
    const timer = window.setTimeout(() => {
      img.src = '';
      reject(new MoshafAssetsError('انتهت مهلة تحميل صورة الصفحة.', 'network'));
    }, 15000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve();
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      reject(new MoshafAssetsError('تعذّر العثور على صور صفحات المصحف.', 'missing'));
    };
    img.src = buildPageImageUrl(page, options);
  });
}

/**
 * فحص سريع عند فتح الصفحة: هل توجد صورة الصفحة الأولى؟ إن غابت فالأصول
 * المنسوخة غير موجودة أصلًا (بناء بلا `Moshaf/` أو نشر لم يتضمنها)،
 * فيُظهر القارئ رسالة واضحة بدل صفحة بيضاء.
 */
export async function probeMoshafAssets(options: AssetUrlOptions = {}): Promise<void> {
  await probePageImage(FIRST_PAGE, options);
}

/** يجلب فهرس الآيات والصفحات (`Quran-hafs.json`) ويتحقق منه بـ Zod. */
export async function fetchHafsIndex(
  fetcher: FetchFn = fetch,
  options: AssetUrlOptions = {},
): Promise<HafsAyahRow[]> {
  let response: Response;
  try {
    response = await fetcher(buildHafsIndexUrl(options));
  } catch {
    throw new MoshafAssetsError('تعذّر الاتصال بخادم أصول المصحف.', 'network');
  }
  if (!response.ok) {
    throw new MoshafAssetsError('تعذّر العثور على فهرس آيات المصحف.', 'missing');
  }
  const parsed = hafsIndexSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new MoshafAssetsError('فهرس آيات المصحف بصيغة غير متوقعة.', 'invalid');
  }
  return parsed.data;
}

/** يجلب التفسير (`tafseer.json`) ويتحقق منه بـ Zod. */
export async function fetchTafseer(
  fetcher: FetchFn = fetch,
  options: AssetUrlOptions = {},
): Promise<TafsirEntry[]> {
  let response: Response;
  try {
    response = await fetcher(buildTafseerUrl(options));
  } catch {
    throw new MoshafAssetsError('تعذّر الاتصال بخادم أصول المصحف.', 'network');
  }
  if (!response.ok) {
    throw new MoshafAssetsError('تعذّر العثور على ملف التفسير.', 'missing');
  }
  const parsed = tafseerSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new MoshafAssetsError('ملف التفسير بصيغة غير متوقعة.', 'invalid');
  }
  return parsed.data;
}

/** خريطة `سورة:آية ← صفحة` لمزامنة التلاوة مع الصفحة المعروضة. */
export function buildAyahPageMap(rows: readonly HafsAyahRow[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const row of rows) {
    map.set(`${row.sura_no}:${row.aya_no}`, row.page);
  }
  return map;
}
