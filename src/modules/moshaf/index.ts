/**
 * النقطة العامة الوحيدة لوحدة المصحف — تستورد الوحدات الأخرى من هنا فقط،
 * لا من ملفات داخلية. (قاعدة 02: `index.ts` هو barrel الوحدة.)
 */
export { MoshafPage } from './pages/MoshafPage';
export type { MoshafPageProps } from './pages/MoshafPage';
export { MoshafReader } from './components/MoshafReader';
export { useMoshafReader } from './hooks/useMoshafReader';
export type { MoshafReaderController } from './hooks/useMoshafReader';
export { useRecitation } from './hooks/useRecitation';
export type { RecitationController } from './types/moshaf.types';
export { buildMoshafAssetUrl, buildPageImageUrl } from './constants/assets';
export {
  FIRST_PAGE,
  LAST_PAGE,
  TOTAL_PAGES,
  MAX_AUDIO_RETRIES,
  SEARCH_MIN_LENGTH,
} from './constants/moshaf';
export { RECITERS, DEFAULT_RECITER, findReciter } from './constants/reciters';
export { SURA_INDEX } from './data/suras';
export { JUZ_INDEX } from './data/juz';
export {
  clampPage,
  nextPage,
  prevPage,
  suraForPage,
  pageForSura,
  juzForPage,
  pageForJuz,
  spreadPages,
  formatPageFile,
} from './utils/pageNavigation';
export { searchAyat, normalizeArabic } from './services/quranSearch';
export { buildAyahAudioUrl, pad3 } from './services/recitation';
export { MoshafAssetsError } from './services/moshafAssets';
export type {
  SuraInfo,
  JuzInfo,
  Reciter,
  AyahRef,
  HafsAyahRow,
  TafsirEntry,
  QuranSearchResult,
  ReaderState,
  RecitationStatus,
} from './types/moshaf.types';
