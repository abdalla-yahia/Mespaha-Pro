/** أنواع وحدة المصحف — صفحة القراءة بالصور + التلاوة المتزامنة + البحث + التفسير. */

export type SuraInfo = {
  id: number;
  nameAr: string;
  nameEn: string;
  nameTranslation: string;
  /** صفحة بداية السورة في مصحف المدينة (1..604). */
  startPage: number;
  ayahCount: number;
  words: number;
  letters: number;
  type: string;
  typeEn: string;
};

export type JuzInfo = {
  number: number;
  nameAr: string;
  /** صفحة بداية الجزء في مصحف المدينة (1..604). */
  startPage: number;
};

/** قارئ من القائمة المنسّقة (رواية حفص فقط — صور الصفحات حفص). */
export type Reciter = {
  id: string;
  nameAr: string;
  /** معرّف العنصر على archive.org. */
  archiveItem: string;
  /**
   * اسم ملف الـ zip داخل العنصر. إن لم يُذكر يُستخدم النمط العام
   * `<sura3>.zip` (ملف zip مستقل لكل سورة).
   */
  zipName?: string;
};

export type AyahRef = {
  sura: number;
  ayah: number;
};

/** صف واحد من `Api/Quran-hafs.json` (6236 صفًا). الأرقام نصوص في الملف الأصلي. */
export type HafsAyahRow = {
  id: number;
  jozz: number;
  page: number;
  sura_no: number;
  sura_name_ar: string;
  aya_no: number;
  aya_text: string;
  aya_text_emlaey: string;
};

/** مدخل تفسير واحد من `Api/tafseer.json` (6236 مدخلًا). */
export type TafsirEntry = {
  number: number;
  aya: number;
  text: string;
};

export type QuranSearchResult = {
  sura: number;
  ayah: number;
  page: number;
  suraNameAr: string;
  text: string;
};

/**
 * حالة قارئ الصفحات — اتحاد مميَّز: الحالات المستحيلة غير قابلة للتمثيل
 * (لا `isLoading && isError` معًا).
 */
export type ReaderState =
  | { status: 'probing' }
  | { status: 'ready'; page: number }
  | { status: 'assets-missing'; detail: string };

export type RecitationStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'failed';

export type UseRecitationOptions = {
  /** خريطة `سورة:آية ← صفحة` (null حتى يُحمَّل فهرس hafs). */
  ayahPageMap: Map<string, number> | null;
  /** أول آية في كل صفحة (null حتى يُحمَّل الفهرس). */
  pageFirstAyah: Map<number, AyahRef> | null;
  /** الصفحة المعروضة حاليًا — نقطة انطلاق التشغيل. */
  currentPage: number;
  /** تُستدعى عند تغيّر صفحة الآية الجارية (مزامنة العرض). */
  onAyahPage: (page: number) => void;
  /** تُستدعى عند تغيّر الآية الجارية (لوحة التفسير). */
  onAyahChange: (ayah: AyahRef | null) => void;
  /** يُحقن في الاختبارات لمحاكاة عنصر الصوت. */
  audioFactory?: () => HTMLAudioElement;
};

export type RecitationController = {
  status: RecitationStatus;
  currentAyah: AyahRef | null;
  reciter: Reciter;
  setReciterId: (id: string) => void;
  repeat: number;
  setRepeat: (count: number) => void;
  volume: number;
  setVolume: (value: number) => void;
  muted: boolean;
  toggleMute: () => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  playFromAyah: (ayah: AyahRef) => void;
  retriesLeft: number;
  error: string | null;
  retry: () => void;
  /** false حتى يُحمَّل فهرس الآيات (زر التشغيل معطَّل قبلها). */
  canPlay: boolean;
};
