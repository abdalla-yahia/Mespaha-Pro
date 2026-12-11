/**
 * خطاف شريط الأحاديث — حديث عشوائي يتبدل كل 10 ثوانٍ كما في app.js،
 * ويتوقف التبديل عندما تكون الصفحة مخفية (بلا عمل مهدور).
 */
import { useCallback, useEffect, useState } from 'react';
import type { ParsedHadith } from '../utils/hadith';
import { pickRandomHadith } from '../utils/hadith';

export const HADITH_ROTATE_MS = 10 * 1000;

export function useHadithTicker(): { hadith: ParsedHadith; next: () => void } {
  const [current, setCurrent] = useState(() => pickRandomHadith());
  const next = useCallback(() => {
    setCurrent((prev) => pickRandomHadith(prev.index));
  }, []);
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) next();
    }, HADITH_ROTATE_MS);
    return () => window.clearInterval(id);
  }, [next]);
  return { hadith: current.hadith, next };
}
