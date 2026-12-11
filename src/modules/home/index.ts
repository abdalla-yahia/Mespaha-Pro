/** المدخل العام الوحيد لموديول home (قاعدة 02 §2). */
export { ClockCard } from './components/ClockCard';
export { HadithTicker } from './components/HadithTicker';
export { LiveClock } from './components/LiveClock';
export { useHadithTicker } from './hooks/useHadithTicker';
export { useNow } from './hooks/useNow';
export { HADITHS } from './data/hadiths';
export type { ParsedHadith } from './utils/hadith';
export { formatCairoDate } from './utils/clock';
export { formatClock } from './utils/clock';
export type { ClockParts } from './utils/clock';
