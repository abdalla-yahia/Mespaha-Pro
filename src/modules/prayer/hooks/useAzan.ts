/**
 * خطاف الأذان — يشغّل صوت الأذان مرة واحدة عند دخول وقت صلاة (لا الشروق)،
 * ويعرض طبقة الأذان حتى إغلاقها أو انتهاء مدتها. بلا تشغيل تلقائي مكرر.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { AZAN_AUDIO_SRC, AZAN_OVERLAY_MS } from '../constants/prayer.constants';
import type { NextPrayerEvent } from '../types/prayer.types';

export function useAzan(next: NextPrayerEvent | null): {
  azanActive: boolean;
  dismissAzan: () => void;
} {
  const [azanActive, setAzanActive] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playedForRef = useRef<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const dismissAzan = useCallback(() => {
    setAzanActive(false);
    audioRef.current?.pause();
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (next === null || !next.isPrayer || next.remainingSeconds !== 0) return;
    const today = new Date().toDateString();
    const marker = `${today}:${next.key}:${String(next.isTomorrow)}`;
    if (playedForRef.current === marker) return;
    playedForRef.current = marker;
    const audio = new Audio(AZAN_AUDIO_SRC);
    audioRef.current = audio;
    void audio.play().catch(() => setAzanActive(false));
    setAzanActive(true);
    // بلا cleanup هنا: الـ effect يعيد التشغيل كل ثانية (كائن next جديد)،
    // وcleanup كان سيلغي مؤقت الإخفاء قبل انتهائه.
    timerRef.current = window.setTimeout(() => setAzanActive(false), AZAN_OVERLAY_MS);
  }, [next]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  return { azanActive, dismissAzan };
}
