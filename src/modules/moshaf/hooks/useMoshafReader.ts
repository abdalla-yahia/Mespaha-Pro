/**
 * خطاف التحكم في قارئ الصفحات — التنسيق فقط، بلا عرض.
 * يملك: حالة الأصول (فحص/جاهز/مفقود)، الصفحة الحالية (معامل URL `?page=`
 * ثم localStorage ثم 1)، الانتشار (صفحة/صفحتان)، اتجاه التقليب، الصوت،
 * ملء الشاشة، ولوحة البحث. الصوت (التلاوة) خطاف مستقل `useRecitation`.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { buildFlipSoundUrl } from '../constants/assets';
import type { AssetUrlOptions } from '../constants/assets';
import { FIRST_PAGE, LAST_PAGE, SPREAD_MIN_WIDTH_PX, STORAGE_KEYS } from '../constants/moshaf';
import { probeMoshafAssets } from '../services/moshafAssets';
import type { ReaderState, SuraInfo } from '../types/moshaf.types';
import {
  clampPage,
  juzForPage,
  keyboardAction,
  nextSpreadPage,
  pageForJuz,
  pageForSura,
  parsePageJump,
  prevSpreadPage,
  spreadPages,
  suraForPage,
} from '../utils/pageNavigation';
import type { PageJumpError } from '../utils/pageNavigation';
import { safeGet, safeGetNumber, safeSet } from '../utils/safeStorage';

export type FlipDirection = 'next' | 'prev' | null;

export type MoshafReaderController = {
  state: ReaderState;
  page: number;
  currentSura: SuraInfo;
  currentJuz: number;
  isWide: boolean;
  spread: number[];
  flipDirection: FlipDirection;
  flipKey: number;
  flipSoundOn: boolean;
  searchOpen: boolean;
  isFullscreen: boolean;
  goToPage: (page: number, origin?: 'user' | 'audio') => void;
  next: () => void;
  prev: () => void;
  /** هل يوجد انتشار تالٍ / سابق — يضبط تعطيل زرّي شريط الأدوات. */
  canNext: boolean;
  canPrev: boolean;
  /** سبب رفض آخر قفزة (null عند قبولها أو عدم المحاولة) — يعرضه شريط الأدوات. */
  jumpError: PageJumpError | null;
  /** قفزة متحقق منها: true عند التنقّل، وfalse مع ضبط jumpError عند الرفض. */
  jumpToPage: (raw: string | number) => boolean;
  clearJumpError: () => void;
  goToSura: (suraId: number) => void;
  goToJuz: (juzNumber: number) => void;
  toggleSearch: () => void;
  closeSearch: () => void;
  toggleFlipSound: () => void;
  toggleFullscreen: () => void;
  retryProbe: () => void;
};

export type UseMoshafReaderOptions = {
  /** يُحقن في الاختبارات لتفادي تحميل صورة حقيقية. */
  probeAssets?: (options?: AssetUrlOptions) => Promise<void>;
  /** مسافة تُستدعى عند ضغط المسافة (تشغيل/إيقاف التلاوة) — تملكها الصفحة. */
  onTogglePlay?: () => void;
};

function readInitialPage(searchParams: URLSearchParams): number {
  const fromUrl = Number(searchParams.get('page'));
  if (Number.isFinite(fromUrl) && fromUrl >= FIRST_PAGE && fromUrl <= LAST_PAGE) {
    return Math.floor(fromUrl);
  }
  return clampPage(safeGetNumber(STORAGE_KEYS.page, FIRST_PAGE));
}

export function useMoshafReader(options: UseMoshafReaderOptions = {}): MoshafReaderController {
  const { probeAssets = probeMoshafAssets, onTogglePlay } = options;
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPageState] = useState(() => readInitialPage(searchParams));
  const [state, setState] = useState<ReaderState>({ status: 'probing' });
  const [probeAttempt, setProbeAttempt] = useState(0);
  const [flipDirection, setFlipDirection] = useState<FlipDirection>(null);
  const [flipKey, setFlipKey] = useState(0);
  const [jumpError, setJumpError] = useState<PageJumpError | null>(null);
  const [flipSoundOn, setFlipSoundOn] = useState(() => safeGet(STORAGE_KEYS.flipSound) !== '0');
  const [searchOpen, setSearchOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isWide, setIsWide] = useState(
    () => window.matchMedia(`(min-width: ${SPREAD_MIN_WIDTH_PX}px)`).matches,
  );
  const pageRef = useRef(page);
  const flipSoundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    probeAssets()
      .then(() => {
        if (!cancelled) setState({ status: 'ready', page: pageRef.current });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: 'assets-missing',
            detail: error instanceof Error ? error.message : '',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [probeAssets, probeAttempt]);

  useEffect(() => {
    const media = window.matchMedia(`(min-width: ${SPREAD_MIN_WIDTH_PX}px)`);
    const onChange = () => setIsWide(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const playFlipSound = useCallback(() => {
    if (!flipSoundOn) return;
    try {
      const audio = flipSoundRef.current ?? new Audio(buildFlipSoundUrl());
      flipSoundRef.current = audio;
      audio.volume = 0.5;
      audio.currentTime = 0;
      void audio.play().catch(() => undefined);
    } catch {
      // صوت زخرفي — فشله لا يكسر القراءة.
    }
  }, [flipSoundOn]);

  const goToPage = useCallback(
    (target: number, origin: 'user' | 'audio' = 'user') => {
      const clamped = clampPage(target);
      const previous = pageRef.current;
      if (clamped === previous) return;
      pageRef.current = clamped;
      setFlipDirection(clamped > previous ? 'next' : 'prev');
      setFlipKey((key) => key + 1);
      setJumpError(null);
      setPageState(clamped);
      setState((current) =>
        current.status === 'ready' ? { status: 'ready', page: clamped } : current,
      );
      safeSet(STORAGE_KEYS.page, String(clamped));
      setSearchParams({ page: String(clamped) }, { replace: true });
      // مزامنة الصوت مع الصفحة الجديدة لا تحتاج خطافًا هنا: الصفحة الأم
      // تمرّر `page` إلى `useRecitation` كـ `currentPage`، وخطاف التلاوة
      // نفسه يعيد التشغيل من أول آية في الصفحة الجديدة إن كان التشغيل
      // جاريًا (ويبقى صامتًا إن كان متوقفًا) — بلا حلقة: تقدّم التلاوة
      // يحدّث `currentPage` إلى صفحة الآية فتبقى الآية ظاهرة.
      if (origin === 'user') playFlipSound();
    },
    [playFlipSound, setSearchParams],
  );

  /**
   * قفزة متحقق منها من حقل "اذهب إلى صفحة": الرقم الصالح ينقّل (ويطلق
   * التقليب المتحرك عبر goToPage)؛ وغير الصالح يرفض بلا أي تنقّل أو
   * تقليب وهمي، مع ضبط jumpError ليعرض شريط الأدوات رسالة عربية.
   */
  const jumpToPage = useCallback(
    (raw: string | number) => {
      const parsed = parsePageJump(raw);
      if (!parsed.valid) {
        setJumpError(parsed.error);
        return false;
      }
      setJumpError(null);
      goToPage(parsed.page);
      return true;
    },
    [goToPage],
  );

  const clearJumpError = useCallback(() => setJumpError(null), []);

  const next = useCallback(() => {
    const target = nextSpreadPage(pageRef.current, isWide);
    if (target !== null) goToPage(target);
  }, [goToPage, isWide]);

  const prev = useCallback(() => {
    const target = prevSpreadPage(pageRef.current, isWide);
    if (target !== null) goToPage(target);
  }, [goToPage, isWide]);

  // على الشاشات الواسعة "التالي" يقلب الانتشار كاملًا (1→3)، فحدّا
  // التعطيل انتشاران لا صفحتان: "السابق" معطّل داخل [1، 2] كلها،
  // و"التالي" معطّل داخل [603، 604] كلها.
  const canNext = nextSpreadPage(page, isWide) !== null;
  const canPrev = prevSpreadPage(page, isWide) !== null;

  const goToSura = useCallback((suraId: number) => goToPage(pageForSura(suraId)), [goToPage]);
  const goToJuz = useCallback((juzNumber: number) => goToPage(pageForJuz(juzNumber)), [goToPage]);
  const toggleSearch = useCallback(() => setSearchOpen((open) => !open), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  const toggleFlipSound = useCallback(() => {
    setFlipSoundOn((on) => {
      safeSet(STORAGE_KEYS.flipSound, on ? '0' : '1');
      return !on;
    });
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    } else {
      void document.documentElement.requestFullscreen().catch(() => undefined);
    }
  }, []);

  const retryProbe = useCallback(() => {
    setState({ status: 'probing' });
    setProbeAttempt((attempt) => attempt + 1);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inField =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA');
      const action = keyboardAction(event.key);
      if (action === null) return;
      if (action === 'close-search') {
        if (searchOpen) {
          event.preventDefault();
          closeSearch();
        }
        return;
      }
      if (inField) return;
      event.preventDefault();
      if (action === 'next') next();
      else if (action === 'prev') prev();
      else if (action === 'first') goToPage(FIRST_PAGE);
      else if (action === 'last') goToPage(LAST_PAGE);
      else onTogglePlay?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeSearch, goToPage, next, onTogglePlay, prev, searchOpen]);

  const currentSura = useMemo(() => suraForPage(page), [page]);
  const currentJuz = useMemo(() => juzForPage(page), [page]);
  const spread = useMemo(() => spreadPages(page, isWide), [page, isWide]);

  return {
    state,
    page,
    currentSura,
    currentJuz,
    isWide,
    spread,
    flipDirection,
    flipKey,
    flipSoundOn,
    searchOpen,
    isFullscreen,
    goToPage,
    next,
    prev,
    canNext,
    canPrev,
    jumpError,
    jumpToPage,
    clearJumpError,
    goToSura,
    goToJuz,
    toggleSearch,
    closeSearch,
    toggleFlipSound,
    toggleFullscreen,
    retryProbe,
  };
}
