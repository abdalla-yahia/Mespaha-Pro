/**
 * مسارات أصول المصحف النهائية بعد النشر — المكان الوحيد الذي يعرفها.
 *
 * آلية النسخ (متفق عليها مع وكيل التأسيس): `vite-plugin-static-copy` في
 * `vite.config.ts` ينسخ وقت البناء من جذر ريبو المستخدم (`Moshaf/`، أو
 * `MOSHAF_SRC`، أو `../mespaha-review/Moshaf` محليًا) إلى `dist/moshaf/`.
 * تُنسخ فقط الملفات التي يستخدمها هذا القارئ — لا كل `Moshaf/` (~520MB):
 *
 * | الأصل | المصدر في الريبو القديم | بعد النشر | الحجم |
 * | ----- | ---------------------- | --------- | ----- |
 * | صور الصفحات (604) | `Quran-Reade-Only/Quran/Hafs2/0001.jpg`…`0604.jpg` | `moshaf/pages/Hafs2/0001.jpg`… | ~98MB |
 * | فهرس الآيات والصفحات | `Api/Quran-hafs.json` | `moshaf/api/Quran-hafs.json` | 3.6MB |
 * | التفسير | `Api/tafseer.json` | `moshaf/api/tafseer.json` | 2.9MB |
 * | البسملة (قبل الآية 1) | `audio/basmalla.mp3` | `moshaf/audio/basmalla.mp3` | 0.3MB |
 * | صوت تقليب الصفحة | `Quran-Reade-Only/Audio/Page-Flip.wav` | `moshaf/audio/Page-Flip.wav` | 0.1MB |
 * | **الإجمالي المنسوخ** | | | **~104MB بدل ~520MB** |
 *
 * ما لا يُنسخ عمدًا: طبعات Hafs1/3/4/5 الأخرى (~380MB — Hafs3 ملفاتها
 * `0001`…`0625` ولا تطابق 604 صفحة)، و`Api/Quran.json` وملفات الروايات
 * (ورش/قالون/شعبة/السوسي/الدوري — تخص عرض النص القديم بالروايات، خارج نطاق
 * هذا القارئ)، وصور الغلافين `front.png`/`back.png` (لا غلاف في هذا القارئ).
 *
 * لماذا تُبنى الروابط من `import.meta.url` في الإنتاج بدل `BASE_URL`؟
 * الراوتر `BrowserRouter` (ADR-0001) يجعل عنوان المستند `/Mespaha-Pro/moshaf`،
 * فأي مسار نسبي (`./moshaf/...` من `BASE_URL`) يُحلّ خطأً إلى
 * `/Mespaha-Pro/moshaf/moshaf/...`. أما الحزمة فيعيش ملفها دائمًا تحت
 * `<base>assets/`، فـ `../moshaf/...` من `import.meta.url` يصل إلى جذر
 * التطبيق تحت أي مسار أساسي (GitHub Pages أو Vercel أو نطاق مخصص) دون
 * إعادة بناء — وهذا هو قصد ADR-0001 نفسه. في التطوير يخدم خادم Vite
 * الأصول المنسوخة من جذر الخادم.
 */
import { appConfig } from '@/config/app';
import { formatPageFile } from '../utils/pageNavigation';

export type AssetUrlOptions = {
  /** `import.meta.env.DEV` — في التطوير تُخدم الأصول من جذر الخادم. */
  isDev?: boolean;
  /** `window.location.origin` — يُستخدم في التطوير فقط. */
  origin?: string;
  /** `import.meta.url` لوحدة الاستدعاء — تُستخدم في الإنتاج فقط. */
  chunkUrl?: string;
  /** مقطع مسار الأصول داخل `dist/` — الافتراضي من `VITE_MOSHAF_BASE_PATH`. */
  baseSegment?: string;
};

/**
 * يبني رابطًا كاملًا لأصل مصحف من مساره النسبي داخل `moshaf/`.
 * دالة نقية قابلة للاختبار — القيم الافتراضية تُقرأ من البيئة وقت التشغيل.
 */
export function buildMoshafAssetUrl(relativePath: string, options: AssetUrlOptions = {}): string {
  const clean = relativePath.replace(/^\/+/, '');
  const segment = (options.baseSegment ?? appConfig.moshafBasePath).replace(/^\/+|\/+$/g, '');
  if (options.isDev ?? import.meta.env.DEV) {
    const origin = options.origin ?? window.location.origin;
    return `${origin}/${segment}/${clean}`;
  }
  const chunkUrl = options.chunkUrl ?? import.meta.url;
  return new URL(`../${segment}/${clean}`, chunkUrl).href;
}

/** رابط صورة صفحة بعد النشر: `moshaf/pages/Hafs2/0001.jpg` … `0604.jpg`. */
export function buildPageImageUrl(page: number, options: AssetUrlOptions = {}): string {
  return buildMoshafAssetUrl(`pages/Hafs2/${formatPageFile(page)}`, options);
}

/** رابط فهرس الآيات والصفحات بعد النشر. */
export function buildHafsIndexUrl(options: AssetUrlOptions = {}): string {
  return buildMoshafAssetUrl('api/Quran-hafs.json', options);
}

/** رابط التفسير بعد النشر. */
export function buildTafseerUrl(options: AssetUrlOptions = {}): string {
  return buildMoshafAssetUrl('api/tafseer.json', options);
}

/** رابط صوت البسملة بعد النشر. */
export function buildBasmallaUrl(options: AssetUrlOptions = {}): string {
  return buildMoshafAssetUrl('audio/basmalla.mp3', options);
}

/** رابط صوت تقليب الصفحة بعد النشر. */
export function buildFlipSoundUrl(options: AssetUrlOptions = {}): string {
  return buildMoshafAssetUrl('audio/Page-Flip.wav', options);
}
