/**
 * ثوابت قارئ المصحف — حدود الصفحات، مفاتيح التخزين، وحدود البحث والصوت.
 * صفحات مصحف المدينة 604 صفحة بالضبط (متحقَّق منها في Hafs2 وفي
 * `Api/Quran-hafs.json`: الصفحات 1..604 كلها موجودة).
 */
export const FIRST_PAGE = 1;
export const LAST_PAGE = 604;
export const TOTAL_PAGES = 604;

/** أبعاد صور Hafs2 بالبكسل — تُستخدم لنسبة العرض إلى الارتفاع في الهيكل العظمي. */
export const PAGE_IMAGE_WIDTH = 550;
export const PAGE_IMAGE_HEIGHT = 765;

/** مفاتيح localStorage الخاصة بالمصحف. `volume_audio` مشترك مع باقي الوحدات (مفتاح قديم). */
export const STORAGE_KEYS = {
  page: 'moshaf_page',
  reciter: 'moshaf_reciter',
  repeat: 'moshaf_repeat',
  flipSound: 'moshaf_flip_sound',
  volume: 'volume_audio',
} as const;

/**
 * ميزانية إعادة محاولة الصوت في الجلسة الواحدة — الدرس من عيب المنشاوي
 * القديم (~158 خطأ/ثانية): العدّاد لا يُصفَّر عند تغيّر المصدر، بل عند
 * التشغيل الناجح أو اختيار قارئ يدويًا فقط.
 */
export const MAX_AUDIO_RETRIES = 5;

/** البحث النصي: 3 أحرف على الأقل (نفس قاعدة النسخة القديمة). */
export const SEARCH_MIN_LENGTH = 3;
export const SEARCH_MAX_QUERY_LENGTH = 150;
/** عدد النتائج المعروضة كحد أقصى — العدد الإجمالي يظهر دائمًا. */
export const SEARCH_MAX_RENDERED = 100;

/** تكرار الآية: 1 = بلا تكرار، 20 كحد أقصى (نفس حد النسخة القديمة). */
export const REPEAT_MIN = 1;
export const REPEAT_MAX = 20;

/** عرض الشاشة الذي يبدأ عنده عرض الانتشار (صفحتان) بدل صفحة واحدة. */
export const SPREAD_MIN_WIDTH_PX = 1024;
