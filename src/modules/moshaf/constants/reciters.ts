/**
 * قائمة القرّاء المنسّقة — رواية حفص فقط (صور الصفحات مصحف حفص).
 * كل رابط صوتي متحقَّق منه بطلب فعلي (HTTP 200 بعد اتباع التحويل)
 * بتاريخ 2026-12-08 للآية الأولى من الفاتحة. النمط العام من النسخة القديمة:
 * `https://archive.org/download/<item>/<sura3>.zip/<sura3><ayah3>.mp3`،
 * و`zipName` يتجاوز اسم الـ zip عندما يختلف (الحصري-الإذاعة، مصطفى إسماعيل).
 * القارئ الافتراضي هو نفسه الافتراضي في النسخة القديمة (عبدالباسط — مجوّد).
 */
import type { Reciter } from '../types/moshaf.types';

export const RECITERS: readonly Reciter[] = [
  {
    id: 'abdulbasit-mujawwad',
    nameAr: 'عبدالباسط عبد الصمد — مجوّد',
    archiveItem: 'alfirdwsiy2018_gmav_201807',
  },
  {
    id: 'minshawi-murattal',
    nameAr: 'محمد صديق المنشاوي — مرتل',
    archiveItem: '128kb____--mp3-------full-----quran----6236---ayaat-----__verse--by---verse---',
  },
  {
    id: 'minshawi-mujawwad',
    nameAr: 'محمد صديق المنشاوي — مجوّد',
    archiveItem: '6236-full-quran-6236-ayah-by--alminshawi-mogawwad-192kb--verse-by-verse',
  },
  {
    id: 'hosary-murattal',
    nameAr: 'محمود خليل الحصري — مرتل',
    archiveItem: '6236_____________full-quran-6236-ayah-by--alhosary--morattal--mad-almonfasel-e',
  },
  {
    id: 'hosary-mujawwad',
    nameAr: 'محمود خليل الحصري — مجوّد',
    archiveItem: 'full-quran-6236-ayah-by--alhosary-mogawwad--128kb--verse-by-verse',
  },
  {
    id: 'hosary-radio',
    nameAr: 'محمود خليل الحصري — الإذاعة',
    archiveItem: '64kb-alhosary-qasr-almonfasel-radio-6236-ayah',
    zipName: '64kb - alhosary--qasr--almonfasel----radio  -6236--ayah.zip',
  },
  {
    id: 'abdulbasit-murattal',
    nameAr: 'عبدالباسط عبد الصمد — مرتل',
    archiveItem:
      '192kb----morattal----quran----6236---ayaat-----__verse--by---verse----_-by--ab_525',
  },
  {
    id: 'mustafa-ismail',
    nameAr: 'مصطفى إسماعيل — مرتل',
    archiveItem: '128kb_202210',
    zipName: '128kb--مصطفى اسماعيل مرتل.zip',
  },
  {
    id: 'qatami',
    nameAr: 'ناصر القطامي — مرتل',
    archiveItem: '6236--aya---ayat---128kb---naser--alqetamy--by--verse--by--verse---full---mosh',
  },
  {
    id: 'afasy',
    nameAr: 'مشاري راشد العفاسي — مرتل',
    archiveItem: '6236-full-quran-6236-ayah-by--mshari-al3afasi--every-sorah-in-folder-114-file',
  },
  {
    id: 'muaiqly',
    nameAr: 'ماهر المعيقلي — مرتل',
    archiveItem: '6236__full-quran-6236-ayah-by-maher-alm3eaqly---every-sorah-in-folder-114-file',
  },
  {
    id: 'ghamdi',
    nameAr: 'سعد الغامدي — مرتل',
    archiveItem: '6236-full-quran-6236-ayah-by--sa3d-alghamdy--every-sorah-in-folder-114-file',
  },
];

/** القارئ الافتراضي عند أول فتح — نفس الافتراضي في النسخة القديمة. */
export const DEFAULT_RECITER: Reciter = RECITERS[0] as Reciter;

export function findReciter(id: string): Reciter {
  return RECITERS.find((reciter) => reciter.id === id) ?? DEFAULT_RECITER;
}
