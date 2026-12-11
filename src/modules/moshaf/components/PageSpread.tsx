/**
 * انتشار صفحات المصحف على `react-pageflip` (2.0.3 / page-flip 2.0.7).
 *
 * RTL: الأطفال معكوسون تمامًا (فيزيائي 0 = صفحة 604 … 603 = صفحة 1)
 * فالصفحة الفردية على اليمين والزوجية على اليسار، و"التالي" منطقيًا
 * هو `flipPrev` فيزيائيًا (انظر `utils/flipController.ts`).
 *
 * الاتجاه (عمودي/أفقي) يقرره التطبيق لا عرض الحاوية: المكتبة تقرر
 * وحدها من `minWidth` (عمودي إن كان العرض < 2×minWidth)، وحاوية
 * الكتاب 768px فقط عند 1440 (AppLayout مقيّد بـ 1120px والفهرس
 * الجانبي يأخذ 304px) فكانت تقع في العمودي خطأً. لذلك يُعاد بناء
 * الكتاب (`key` يحوي الوضع) مع `usePortrait` حسب الانتشار:
 * انتشار (صفحتان) ← `usePortrait={false}` أي أفقي دائمًا، وصفحة
 * واحدة ← عمودي (الحاوية مقيّدة بـ 550px < 2×minWidth فيبقى
 * عموديًا دائمًا). `minWidth={300}`: حدّ المكتبة الأدنى لعرض
 * الصفحة — أصغر حاوية واسعة 672px (عند 1024) تتسع لـ 2×300،
 * وأصغر حاوية ضيقة 328px (عند 360) تتسع لـ 300، فلا فيض أفقي.
 *
 * `startPage` هو الفهرس الفيزيائي لأول صفحة منطقية (لا بداية
 * الانتشار الفيزيائي): في الأفقي `show()` تعرض الانتشار الحاوي
 * له، وفي العمودي تعرض الصفحة نفسها — ولو كانت بداية الانتشار
 * (602) لعرض العمودي الصفحة 2 بينما الحالة تقول 1.
 *
 * السحب مدعوم لمسًا وفأرةً والنقر على الزوايا من المكتبة نفسها.
 *
 * المزامنة مع حالة القارئ (`pages`): أي تغيّر في `pages` — زرّا
 * الشريط، لوحة المفاتيح، بحث/سورة/جزء، تقدّم التلاوة — يمرّر
 * المتحكم ليقلب الكتاب متحركًا إلى الانتشار الجديد؛ وقلب السحب
 * من المكتبة يعود عبر `onNext`/`onPrev` (أو `onFlipToPage` إن
 * وُصلت — أدق، لأنها تنقل صفحة واحدة في الوضع العمودي بدل
 * انتشار كامل). أحداث `flip` التي تُكمل قلبًا برمجيًا جاريًا
 * تُتجاهل فلا يتقدّم القارئ مرتين؛ ونقرة "التالي" مرتين سريعًا
 * تُسلسل ولا تُضاعف.
 *
 * الأداء: الأطفال الـ 604 مثبّتون بـ `useMemo` + `renderOnlyPageLengthChange`
 * فلا يعيد بناء الكتاب كل إعادة رسم (المكتبة تدمّر الصفحات وتعيد
 * تحميلها عند كل تغيّر أطفال)، والصور الكسولة داخل صفحات
 * `display: none` لا تُحمَّل حتى تظهر.
 */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import type { FlipDirection } from '../hooks/useMoshafReader';
import { PageFigure } from './PageFigure';
import type { Locale } from '../utils/translate';
import {
  FLIP_FLIPPING_TIME_MS,
  FlipController,
  isFlipBookLike,
  logicalFirstPageForPhysicalIndex,
  physicalIndexForPage,
  type FlipOrientation,
} from '../utils/flipController';

export type PageSpreadProps = {
  pages: number[];
  /** محفوظ للتوافق مع القارئ — الحركة الآن من المكتبة لا من CSS. */
  flipDirection: FlipDirection;
  /** محفوظ للتوافق مع القارئ — لا يُستخدم. */
  flipKey: number;
  locale: Locale;
  t: (key: string, vars?: Record<string, string | number>) => string;
  onNext: () => void;
  onPrev: () => void;
  /**
   * تُستدعى عند قلب سحبٍ من المكتبة بصفحة الانتشار الجديدة — أدق من
   * `onNext`/`onPrev` (صفحة واحدة في الوضع العمودي). اختيارية:
   * بدونها يُستخدم `onNext`/`onPrev`.
   */
  onFlipToPage?: (page: number) => void;
};

type FlipBookRefHandle = {
  pageFlip: () => unknown;
};

type FlipEvent = {
  data?: unknown;
};

function eventPage(event: unknown): number | null {
  if (typeof event !== 'object' || event === null) return null;
  const data = (event as FlipEvent).data;
  return typeof data === 'number' ? data : null;
}

function eventText(event: unknown): string | null {
  if (typeof event !== 'object' || event === null) return null;
  const data = (event as FlipEvent).data;
  return typeof data === 'string' ? data : null;
}

function eventInit(event: unknown): { page: number; mode: FlipOrientation } | null {
  if (typeof event !== 'object' || event === null) return null;
  const data = (event as FlipEvent).data;
  if (typeof data !== 'object' || data === null) return null;
  const record = data as { page?: unknown; mode?: unknown };
  if (typeof record.page !== 'number') return null;
  if (record.mode !== 'portrait' && record.mode !== 'landscape') return null;
  return { page: record.page, mode: record.mode };
}

export function PageSpread({ pages, locale, t, onNext, onPrev, onFlipToPage }: PageSpreadProps) {
  const bookRef = useRef<FlipBookRefHandle | null>(null);
  const controllerRef = useRef<FlipController | null>(null);
  if (controllerRef.current === null) {
    controllerRef.current = new FlipController(FLIP_FLIPPING_TIME_MS);
  }
  const orientationRef = useRef<FlipOrientation>(pages.length > 1 ? 'landscape' : 'portrait');
  const pagesRef = useRef(pages);
  // المكتبة تسجّل معالجات الأحداث مرة واحدة عند أول بناء، فتُقرأ
  // الاستدعاءات من ref محدَّث لا من إغلاق أول رسم (وإلا بقيت
  // `onNext`/`onPrev` القديمان إلى الأبد).
  const callbacksRef = useRef({ onNext, onPrev, onFlipToPage });
  useEffect(() => {
    pagesRef.current = pages;
    callbacksRef.current = { onNext, onPrev, onFlipToPage };
  });
  const inFlightTargetRef = useRef<number | null>(null);
  const inFlightTimerRef = useRef<number | null>(null);
  const lastLibraryPageRef = useRef(pages[0] ?? 1);
  // تتبّع إمساك المستخدم بالكتاب: فخّ السحب الفاشل عند الحد في
  // المكتبة (انظر `flipController.ts`) لا يُكتشف إلا عند إفلات
  // المؤشر — فالسحب الفاشل يترك الحالة `user_fold` بلا حدث `flip`
  // ولا عودة إلى `read`، فيُعاد تزامن الكتاب مع حالة القارئ بعد
  // انتهاء أي حركة شرعية (`flippingTime + 600ms`).
  const pointerDownRef = useRef(false);
  const dragEndTimerRef = useRef<number | null>(null);

  // دالة ترجمة مستقرة الهوية (الأصل تُعاد كل رسم في الصفحة الأم):
  // الأطفال المذكّرون يعتمدون عليها فلا يُعاد بناؤهم عبثًا.
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  });
  const stableT = useCallback(
    (key: string, vars?: Record<string, string | number>) => tRef.current(key, vars),
    [],
  );

  // الأطفال بالترتيب الفيزيائي المعكوس: 604 … 1.
  const children = useMemo(
    () =>
      Array.from({ length: 604 }, (_, index) => 604 - index).map((page) => (
        <PageFigure key={page} page={page} locale={locale} t={stableT} />
      )),
    [locale, stableT],
  );

  const clearInFlight = useCallback(() => {
    inFlightTargetRef.current = null;
    if (inFlightTimerRef.current !== null) {
      window.clearTimeout(inFlightTimerRef.current);
      inFlightTimerRef.current = null;
    }
  }, []);

  const markInFlight = useCallback(
    (target: number) => {
      inFlightTargetRef.current = target;
      if (inFlightTimerRef.current !== null) {
        window.clearTimeout(inFlightTimerRef.current);
      }
      inFlightTimerRef.current = window.setTimeout(
        () => {
          inFlightTargetRef.current = null;
          inFlightTimerRef.current = null;
        },
        FLIP_FLIPPING_TIME_MS + 1500,
      );
    },
    [],
  );

  const attachBook = useCallback(() => {
    const controller = controllerRef.current;
    if (controller === null) return;
    const raw: unknown = bookRef.current?.pageFlip();
    controller.attach(isFlipBookLike(raw) ? raw : null);
  }, []);

  const clearDragEndTimer = useCallback(() => {
    if (dragEndTimerRef.current !== null) {
      window.clearTimeout(dragEndTimerRef.current);
      dragEndTimerRef.current = null;
    }
  }, []);

  const handlePointerDown = useCallback(() => {
    pointerDownRef.current = true;
    controllerRef.current?.setPointerDown(true);
    // سحب جديد يلغي فحص نهاية السحب السابق.
    clearDragEndTimer();
  }, [clearDragEndTimer]);

  const handlePointerUp = useCallback(() => {
    if (!pointerDownRef.current) return;
    pointerDownRef.current = false;
    controllerRef.current?.setPointerDown(false);
    clearDragEndTimer();
    // بعد انتهاء السحب: أي حركة شرعية تنتهي خلال `flippingTime`
    // وتعيد الحالة إلى `read`؛ فإن بقيت غير `read` بعد المهلة فهو
    // سحب فاشل عند الحد (بلا `calc` ولا حدث) فيُعاد تزامن الكتاب مع
    // حالة القارئ فورًا — حتى قبل أي تنقّل لاحق. وإن بدأ سحب جديد
    // قبل المهلة ألغى الفحص (انظر `handlePointerDown` وفحص
    // `isPointerDown` أدناه) فلا يُنتزع الكتاب من يد المستخدم.
    dragEndTimerRef.current = window.setTimeout(
      () => {
        dragEndTimerRef.current = null;
        const controller = controllerRef.current;
        if (controller === null || controller.isPointerDown()) return;
        // قلب برمجي جارٍ أو طلب معلّق: له مهلته الخاصة (watchdog) —
        // لا يُقاطَع باسترداد فوري فيقطع حركته.
        if (controller.isBusy()) return;
        const state = controller.getBookState();
        if (state !== null && state !== 'read') {
          controller.resyncToPage(pagesRef.current[0] ?? 1);
        }
      },
      FLIP_FLIPPING_TIME_MS + 600,
    );
  }, [clearDragEndTimer]);

  useEffect(() => {
    attachBook();
    const controller = controllerRef.current;
    return () => {
      controller?.detach();
      if (inFlightTimerRef.current !== null) {
        window.clearTimeout(inFlightTimerRef.current);
        inFlightTimerRef.current = null;
      }
      clearDragEndTimer();
    };
  }, [attachBook, clearDragEndTimer]);

  // الإفلات خارج حاوية الكتاب لا يصل إلى معالجاتها (بلا التقاط
  // مؤشر)، فيُسمَع على النافذة كلها.
  useEffect(() => {
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [handlePointerUp]);

  // مزامنة حالة القارئ → الكتاب: أي تغيّر في `pages` يقلب متحركًا.
  // إعادة الربط أولًا: بعد إعادة بناء الكتاب (تغيّر الوضع/اللغة)
  // قد تشير `ref` إلى نسخة جديدة لم تُربط بعد.
  useEffect(() => {
    const controller = controllerRef.current;
    if (controller === null) return;
    attachBook();
    const target = pages[0] ?? 1;
    if (controller.requestFlipTo(target)) markInFlight(target);
  }, [pages, attachBook, markInFlight]);

  const handleInit = useCallback((event: unknown) => {
    const init = eventInit(event);
    if (init !== null) {
      orientationRef.current = init.mode;
      lastLibraryPageRef.current = logicalFirstPageForPhysicalIndex(init.page, init.mode);
    }
    attachBook();
  }, [attachBook]);

  const handleChangeOrientation = useCallback((event: unknown) => {
    const mode = eventText(event);
    if (mode === 'portrait' || mode === 'landscape') orientationRef.current = mode;
  }, []);

  const handleChangeState = useCallback((event: unknown) => {
    const state = eventText(event);
    if (state !== null) controllerRef.current?.notifyState(state);
  }, []);

  const handleFlip = useCallback(
    (event: unknown) => {
      const physical = eventPage(event);
      if (physical === null) return;
      const logical = logicalFirstPageForPhysicalIndex(physical, orientationRef.current);
      lastLibraryPageRef.current = logical;
      controllerRef.current?.notifyFlip(physical);

      const inFlight = inFlightTargetRef.current;
      if (inFlight !== null) {
        // قلب برمجي جارٍ: هذا الحدث إكماله (أو تقدّم وسيط نحوه) —
        // لا يحرّك القارئ، وإلا تقدّم مرتين.
        if (logical === inFlight) clearInFlight();
        return;
      }

      const currentFirst = pagesRef.current[0] ?? 1;
      if (logical === currentFirst) return;
      const { onNext: next, onPrev: prev, onFlipToPage: flipToPage } = callbacksRef.current;
      if (flipToPage !== undefined) {
        flipToPage(logical);
        return;
      }
      if (logical > currentFirst) next();
      else prev();
    },
    [clearInFlight],
  );

  const isWide = pages.length > 1;
  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={
        isWide
          ? { width: '100%' }
          : { width: '100%', maxWidth: 550, marginInline: 'auto' }
      }
    >
      <HTMLFlipBook
        key={`${locale}-${isWide ? 'spread' : 'single'}`}
        ref={bookRef}
        startPage={physicalIndexForPage(pages[0] ?? 1)}
        size="stretch"
        width={550}
        height={765}
        minWidth={300}
        maxWidth={550}
        minHeight={400}
        maxHeight={1000}
        drawShadow
        flippingTime={FLIP_FLIPPING_TIME_MS}
        usePortrait={!isWide}
        startZIndex={0}
        autoSize
        maxShadowOpacity={0.5}
        showCover={false}
        mobileScrollSupport
        clickEventForward
        useMouseEvents
        swipeDistance={30}
        showPageCorners
        disableFlipByClick={false}
        className="moshaf-flipbook"
        style={{ width: '100%' }}
        renderOnlyPageLengthChange
        onFlip={handleFlip}
        onChangeOrientation={handleChangeOrientation}
        onChangeState={handleChangeState}
        onInit={handleInit}
      >
        {children}
      </HTMLFlipBook>
    </div>
  );
}
