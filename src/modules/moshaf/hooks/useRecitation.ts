/**
 * خطاف التلاوة — عنصر `<audio>` واحد يتقدّم آية بآية ويزامن الصفحة
 * المعروضة مع الآية الجارية عبر خريطة `سورة:آية ← صفحة`.
 * موروث من النسخة القديمة: بسملة قبل الآية 1 (إلا التوبة)، تكرار الآية،
 * الصوت تحت مفتاح `volume_audio` المشترك، وميزانية إعادة محاولة (5)
 * على مستوى الجلسة لا تُصفَّر عند تغيّر المصدر.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { buildBasmallaUrl } from '../constants/assets';
import { findReciter } from '../constants/reciters';
import { MAX_AUDIO_RETRIES, REPEAT_MAX, REPEAT_MIN, STORAGE_KEYS } from '../constants/moshaf';
import { SURA_INDEX } from '../data/suras';
import { buildAyahAudioUrl, needsBasmalla } from '../services/recitation';
import type {
  AyahRef,
  RecitationController,
  RecitationStatus,
  Reciter,
  UseRecitationOptions,
} from '../types/moshaf.types';
import { safeGet, safeGetNumber, safeSet } from '../utils/safeStorage';

function clampVolume(value: number): number {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 1));
}

export function useRecitation(options: UseRecitationOptions): RecitationController {
  const { ayahPageMap, pageFirstAyah, currentPage, onAyahPage, onAyahChange } = options;
  const audioFactory = options.audioFactory ?? (() => new Audio());
  const [status, setStatus] = useState<RecitationStatus>('idle');
  const [currentAyah, setCurrentAyah] = useState<AyahRef | null>(null);
  const [reciter, setReciter] = useState<Reciter>(() =>
    findReciter(safeGet(STORAGE_KEYS.reciter) ?? ''),
  );
  const [repeat, setRepeatState] = useState(() =>
    Math.min(REPEAT_MAX, Math.max(REPEAT_MIN, safeGetNumber(STORAGE_KEYS.repeat, 1))),
  );
  const [volume, setVolumeState] = useState(() =>
    clampVolume(safeGetNumber(STORAGE_KEYS.volume, 1)),
  );
  const [muted, setMuted] = useState(false);
  const [retriesLeft, setRetriesLeft] = useState(MAX_AUDIO_RETRIES);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const statusRef = useRef(status);
  const currentAyahRef = useRef(currentAyah);
  const reciterRef = useRef(reciter);
  const repeatRef = useRef(repeat);
  const retriesLeftRef = useRef(retriesLeft);
  const repeatLeftRef = useRef(0);
  const playingBasmallaRef = useRef(false);
  const retryTimerRef = useRef<number | null>(null);
  /**
   * جيل التشغيل (epoch): يزيد مع كل بدء/إيقاف/تغيير قارئ. أي حدث أو
   * مؤقّت من جيل أقدم (ended/error/إعادة محاولة بعد تقليب سريع)
   * يُتجاهل، فلا يتقدّم تشغيل قديم بعد تقليب أحدث ولا يعمل مساران معًا.
   */
  const epochRef = useRef(0);
  const bumpEpoch = useCallback(() => {
    epochRef.current += 1;
    return epochRef.current;
  }, []);

  const clearRetryTimer = useCallback(() => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);
  useEffect(() => {
    currentAyahRef.current = currentAyah;
  }, [currentAyah]);
  useEffect(() => {
    reciterRef.current = reciter;
  }, [reciter]);
  useEffect(() => {
    repeatRef.current = repeat;
  }, [repeat]);
  useEffect(() => {
    retriesLeftRef.current = retriesLeft;
  }, [retriesLeft]);

  const loadAyahAudio = useCallback((ayah: AyahRef) => {
    const audio = audioRef.current;
    if (audio === null) return;
    playingBasmallaRef.current = false;
    audio.src = buildAyahAudioUrl(reciterRef.current, ayah.sura, ayah.ayah);
    setStatus('loading');
    void audio.play().catch(() => undefined);
  }, []);

  const startAyah = useCallback(
    (
      ayah: AyahRef,
      options?: {
        /**
         * مزامنة عرض الصفحة مع الآية (افتراضيًا نعم). إعادة التشغيل
         * بعد تقليب تمرّر `false`: الصفحة المعروضة هي الهدف أصلًا،
         * فإعادة المزامنة قد ترتدّ بالقارئ إلى صفحة أخرى إن اختلفت
         * خريطة الآية عن الصفحة المعروضة.
         */
        syncPage?: boolean;
      },
    ) => {
      const audio = audioRef.current;
      if (audio === null) return;
      bumpEpoch();
      clearRetryTimer();
      setError(null);
      setCurrentAyah(ayah);
      currentAyahRef.current = ayah;
      repeatLeftRef.current = repeatRef.current - 1;
      onAyahChange(ayah);
      const page = ayahPageMap?.get(`${ayah.sura}:${ayah.ayah}`);
      if (page !== undefined && options?.syncPage !== false) onAyahPage(page);
      statusRef.current = 'loading';
      if (ayah.ayah === 1 && needsBasmalla(ayah.sura)) {
        playingBasmallaRef.current = true;
        audio.src = buildBasmallaUrl();
        setStatus('loading');
        void audio.play().catch(() => undefined);
      } else {
        loadAyahAudio(ayah);
      }
    },
    [ayahPageMap, bumpEpoch, clearRetryTimer, loadAyahAudio, onAyahChange, onAyahPage],
  );

  /**
   * إيقاف نظيف: إيقاف + تفريغ المصدر (فلا يبقى صوت متبقٍ) + إلغاء
   * إعادة المحاولة المعلّقة + إبطال أحداث الجيل الحالي.
   */
  const stop = useCallback(() => {
    bumpEpoch();
    clearRetryTimer();
    const audio = audioRef.current;
    if (audio !== null) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    playingBasmallaRef.current = false;
    statusRef.current = 'idle';
    setStatus('idle');
    setCurrentAyah(null);
    currentAyahRef.current = null;
    onAyahChange(null);
  }, [bumpEpoch, clearRetryTimer, onAyahChange]);

  const advanceAyah = useCallback(() => {
    const current = currentAyahRef.current;
    if (current === null) return;
    const sura = SURA_INDEX[current.sura - 1];
    if (sura === undefined) return;
    if (current.ayah < sura.ayahCount) {
      startAyah({ sura: current.sura, ayah: current.ayah + 1 });
    } else if (current.sura < 114) {
      startAyah({ sura: current.sura + 1, ayah: 1 });
    } else {
      stop();
    }
  }, [startAyah, stop]);

  const handleEnded = useCallback(() => {
    // حدث من جيل أقدم (بعد تقليب/إيقاف) لا يتقدّم التشغيل.
    if (statusRef.current === 'idle' || currentAyahRef.current === null) return;
    if (playingBasmallaRef.current) {
      const current = currentAyahRef.current;
      if (current !== null) loadAyahAudio(current);
      return;
    }
    if (repeatLeftRef.current > 0) {
      repeatLeftRef.current -= 1;
      const audio = audioRef.current;
      if (audio !== null) {
        audio.currentTime = 0;
        void audio.play().catch(() => undefined);
      }
      return;
    }
    advanceAyah();
  }, [advanceAyah, loadAyahAudio]);

  const handleError = useCallback(() => {
    if (statusRef.current === 'idle') return;
    if (playingBasmallaRef.current) {
      // فشل البسملة لا يوقف التلاوة — ننتقل للآية مباشرة.
      const current = currentAyahRef.current;
      if (current !== null) loadAyahAudio(current);
      return;
    }
    const remaining = retriesLeftRef.current - 1;
    retriesLeftRef.current = remaining;
    setRetriesLeft(remaining);
    if (remaining > 0) {
      setStatus('loading');
      clearRetryTimer();
      const epoch = epochRef.current;
      retryTimerRef.current = window.setTimeout(() => {
        // تقليب/إيقاف أحدث أثناء الانتظار يلغي إعادة المحاولة.
        if (epoch !== epochRef.current) return;
        const audio = audioRef.current;
        if (audio !== null) void audio.play().catch(() => undefined);
      }, 600);
    } else {
      clearRetryTimer();
      setStatus('failed');
      setError('audioFailed');
    }
  }, [clearRetryTimer, loadAyahAudio]);

  const actionsRef = useRef({ handleEnded, handleError });
  useEffect(() => {
    actionsRef.current = { handleEnded, handleError };
  });

  useEffect(() => {
    const audio = audioFactory();
    audio.preload = 'auto';
    audio.volume = clampVolume(safeGetNumber(STORAGE_KEYS.volume, 1));
    audioRef.current = audio;
    const onEnded = () => actionsRef.current.handleEnded();
    const onError = () => actionsRef.current.handleError();
    const onPlaying = () => {
      retriesLeftRef.current = MAX_AUDIO_RETRIES;
      setRetriesLeft(MAX_AUDIO_RETRIES);
      setStatus('playing');
    };
    const onPause = () => {
      if (statusRef.current === 'playing') setStatus('paused');
    };
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    return () => {
      clearRetryTimer();
      bumpEpoch();
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * هل الآية ظاهرة في الانتشار الحالي؟ الانتشار [فردية، زوجية] على
   * الواسع وصفحة واحدة على الضيق؛ `{currentPage, currentPage + 1}`
   * تغطي الحالتين بأمان (الصفحة الزائدة في الضيق لا تضرّ: التقدّم
   * الصوتي إليها يحدّث `currentPage` أصلًا).
   */
  const isAyahVisible = useCallback(
    (ayah: AyahRef) => {
      const page = ayahPageMap?.get(`${ayah.sura}:${ayah.ayah}`);
      return page !== undefined && page >= currentPage && page <= currentPage + 1;
    },
    [ayahPageMap, currentPage],
  );

  const play = useCallback(() => {
    if (statusRef.current === 'paused') {
      // إيقاف مؤقت ثم تقليب: الاستئناف يستأنف الآية القديمة في صفحة
      // لم تعد ظاهرة — نعيد التشغيل من أول الصفحة الجديدة بدلًا منها.
      const current = currentAyahRef.current;
      if (current !== null && !isAyahVisible(current)) {
        const start = pageFirstAyah?.get(currentPage);
        if (start !== undefined) {
          startAyah(start, { syncPage: false });
          return;
        }
      }
      void audioRef.current?.play().catch(() => undefined);
      return;
    }
    if (currentAyahRef.current !== null) {
      startAyah(currentAyahRef.current);
      return;
    }
    const start = pageFirstAyah?.get(currentPage);
    if (start !== undefined) startAyah(start);
  }, [currentPage, isAyahVisible, pageFirstAyah, startAyah]);

  /**
   * مزامنة التقليب مع التلاوة: عند تغيّر الصفحة المعروضة أثناء
   * تشغيل (أو تحميل) التلاوة، وكانت الآية الجارية خارج الانتشار
   * الجديد، تبدأ تلاوة أول آية في الصفحة الجديدة بالقارئ المختار
   * (مع البسملة حسب القواعد) وتتوقف السابقة نظيفًا عبر `startAyah`
   * (جيل جديد + مصدر جديد). وحالة `failed` مشمولة: تقليب بعد فشل
   * الشبكة يعيد المحاولة مرة واحدة للصفحة الجديدة (بلا عاصفة —
   * ميزانية إعادة المحاولة مستنفدة أصلًا فيُعاد الفشل فورًا إن
   * بقيت الشبكة معطّلة). الإيقاف المؤقت والخمول يبقيان صامتين:
   * لا تشغيل فجأة عند فتح الصفحة ولا بعد تقليب وأنت موقف.
   * تقدّم التلاوة نفسه لا يعيد التشغيل: `onAyahPage` يحدّث
   * `currentPage` إلى صفحة الآية، فتبقى الآية ظاهرة.
   */
  useEffect(() => {
    if (
      statusRef.current !== 'playing' &&
      statusRef.current !== 'loading' &&
      statusRef.current !== 'failed'
    )
      return;
    const current = currentAyahRef.current;
    if (current !== null && isAyahVisible(current)) return;
    const start = pageFirstAyah?.get(currentPage);
    if (start === undefined) return;
    if (current !== null && start.sura === current.sura && start.ayah === current.ayah) return;
    startAyah(start, { syncPage: false });
  }, [currentPage, isAyahVisible, pageFirstAyah, startAyah]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    statusRef.current = 'paused';
    setStatus('paused');
  }, []);

  const togglePlay = useCallback(() => {
    if (statusRef.current === 'playing' || statusRef.current === 'loading') pause();
    else play();
  }, [pause, play]);

  const setReciterId = useCallback(
    (id: string) => {
      const next = findReciter(id);
      safeSet(STORAGE_KEYS.reciter, next.id);
      setReciter(next);
      reciterRef.current = next;
      retriesLeftRef.current = MAX_AUDIO_RETRIES;
      setRetriesLeft(MAX_AUDIO_RETRIES);
      // أثناء التشغيل فقط يُعاد التشغيل من نفس الموضع بالقارئ الجديد؛
      // وإن كان متوقفًا (إيقاف مؤقت أو خمول) يبقى صامتًا.
      if (
        currentAyahRef.current !== null &&
        (statusRef.current === 'playing' || statusRef.current === 'loading')
      ) {
        startAyah(currentAyahRef.current);
      }
    },
    [startAyah],
  );

  const setRepeat = useCallback((count: number) => {
    const clamped = Math.min(REPEAT_MAX, Math.max(REPEAT_MIN, Math.floor(count) || 1));
    safeSet(STORAGE_KEYS.repeat, String(clamped));
    setRepeatState(clamped);
  }, []);

  const setVolume = useCallback((value: number) => {
    const clamped = clampVolume(value);
    safeSet(STORAGE_KEYS.volume, String(clamped));
    setVolumeState(clamped);
    if (audioRef.current !== null) audioRef.current.volume = clamped;
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((wasMuted) => {
      if (audioRef.current !== null) audioRef.current.muted = !wasMuted;
      return !wasMuted;
    });
  }, []);

  const retry = useCallback(() => {
    bumpEpoch();
    clearRetryTimer();
    retriesLeftRef.current = MAX_AUDIO_RETRIES;
    setRetriesLeft(MAX_AUDIO_RETRIES);
    setError(null);
    if (currentAyahRef.current !== null) startAyah(currentAyahRef.current);
    else play();
  }, [bumpEpoch, clearRetryTimer, play, startAyah]);

  return {
    status,
    currentAyah,
    reciter,
    setReciterId,
    repeat,
    setRepeat,
    volume,
    setVolume,
    muted,
    toggleMute,
    play,
    pause,
    togglePlay,
    playFromAyah: startAyah,
    retriesLeft,
    error,
    retry,
    canPlay: ayahPageMap !== null && pageFirstAyah !== null,
  };
}
