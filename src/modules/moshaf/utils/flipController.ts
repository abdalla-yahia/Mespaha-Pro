/**
 * متحكم تقليب المصحف فوق `react-pageflip` / `page-flip`.
 *
 * كيف يعمل RTL هنا — اقرأ قبل أن تلمس الترتيب:
 * المكتبة LTR بطبيعتها: الانتشار `[يسار، يمين]` من أطفالها بالترتيب،
 * و`flipNext` يقلب الورقة اليمنى إلى اليسار. لذلك نمرّر الأطفال
 * معكوسين تمامًا (فيزيائي 0 = صفحة منطقية 604 … فيزيائي 603 = صفحة 1):
 * الانتشار الفيزيائي `[602، 603]` يعرض منطقيًا `[2 يسارًا، 1 يمينًا]`
 * أي الصفحة 1 على اليمين كما يجب في كتاب عربي، و"التالي" منطقيًا
 * (1→3→5…) هو `flipPrev` فيزيائيًا — قلب الورقة اليسرى إلى اليمين،
 * وهو اتجاه التقليب الصحيح لكتاب RTL — بينما "السابق" هو `flipNext`.
 * `flipToPage` في المكتبة نفسها يقلب قفزة واحدة متحركة من الانتشار
 * المجاور للهدف، فالقفز البعيد (بحث/سورة/جزء) متحرك لا فوري.
 *
 * التعليق (stall): استدعاء قلبٍ أثناء قلبٍ جارٍ قد لا يُكمل أبدًا
 * (يُقاس في الاختبارات بكتاب وهمي لا يُكمل). لذلك كل طلب يمرّ
 * بجيل (generation) + مهلة مراقبة (watchdog): إن لم يصل الكتاب
 * إلى الهدف خلال `flippingTime + 600ms` يُستعاد فورًا بـ `turnToPage`
 * (فوري بلا حركة، ويُطلق حدث `flip` فيُغلق الطلب)، وتُلغى الطلبات
 * الأحدث فقط هي التي تُنفَّذ (الأقدم يُدمج في الأحدث).
 *
 * فخّ السحب الفاشل عند الحد (page-flip 2.0.7): سحب المستخدم يمرّ
 * بـ `fold()` التي تضبط الحالة `user_fold` قبل أن يبدأ `start()`،
 * و`start()` يرفض الاتجاه عند الحد (`checkDirection` يفشل عند أول/
 * آخر صفحة) فيبقى `calc` فارغًا؛ وعند إفلات المؤشر يستدعي `stopMove()`
 * الذي لا يفعل شيئًا بلا `calc`، فلا حركة ولا حدث `flip` ولا عودة
 * إلى `read` أبدًا. و`turnToPage` (عبر `pages.show()`) يحرّك الصفحات
 * لكنه لا يمسّ حالة المتحكم إطلاقًا، فتبقى `user_fold` إلى الأبد.
 * لذلك: (1) أي طلب يُعلَّق لأن الحالة ليست `read` تُجدول له مهلة
 * مراقبة خاصة به تستعيد الهدف بـ `turnToPage`؛ (2) بعد أي استرداد
 * تُعلَّم حالة المكتبة `stateUntrusted` فيتجاوز الطلب التالي حارس
 * `read` مرة واحدة (والمؤشر مرفوع فقط) فينفّذ قلبًا حقيقيًا يعيد
 * المكتبة نفسها إلى `read`؛ (3) أثناء إمساك المستخدم بالكتاب
 * (المؤشر مضغوط) لا يُنتزع الكتاب منه أبدًا — المهلة تُعاد جدولتها.
 */
import { LAST_PAGE } from '../constants/moshaf';
import { clampPage } from './pageNavigation';

export type FlipOrientation = 'portrait' | 'landscape';

/** الحد الأدنى من واجهة `PageFlip` الذي يستخدمه المتحكم (قابل للحقن في الاختبارات). */
export type FlipBookLike = {
  flipNext: (corner?: 'top' | 'bottom') => void;
  flipPrev: (corner?: 'top' | 'bottom') => void;
  flip: (page: number, corner?: 'top' | 'bottom') => void;
  turnToPage: (page: number) => void;
  getCurrentPageIndex: () => number;
  getPageCount: () => number;
  getState: () => string;
  getOrientation: () => FlipOrientation;
};

/** حارس نوع: أي كائن يملك طرق الكتاب يُقبل ككتاب (يحمي من `any` الآتي من ref المكتبة). */
export function isFlipBookLike(value: unknown): value is FlipBookLike {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<FlipBookLike>;
  return (
    typeof candidate.flipNext === 'function' &&
    typeof candidate.flipPrev === 'function' &&
    typeof candidate.flip === 'function' &&
    typeof candidate.turnToPage === 'function' &&
    typeof candidate.getCurrentPageIndex === 'function' &&
    typeof candidate.getPageCount === 'function' &&
    typeof candidate.getState === 'function' &&
    typeof candidate.getOrientation === 'function'
  );
}

/**
 * الفهرس الفيزيائي (0-based في أطفال الكتاب المعكوسين) لصفحة منطقية.
 * صفحة 1 ← 603، وصفحة 604 ← 0.
 */
export function physicalIndexForPage(page: number): number {
  return LAST_PAGE - clampPage(page);
}

/** الصفحة المنطقية (1..604) لفهرس فيزيائي. */
export function logicalPageForPhysicalIndex(index: number): number {
  return clampPage(LAST_PAGE - index);
}

/**
 * بداية الانتشار الفيزيائي لانتشار منطقي (أول فهرس فيزيائي فيه).
 * الانتشار المنطقي [1، 2] ← فيزيائي 602؛ و[5] منفردة ← 599.
 */
export function physicalSpreadStartForPages(pages: readonly number[]): number {
  if (pages.length === 0) return physicalIndexForPage(1);
  let max = pages[0] ?? 1;
  for (const page of pages) max = Math.max(max, page);
  return LAST_PAGE - clampPage(max);
}

/** أول صفحة منطقية في الانتشار الذي يبدأ عند فهرس فيزيائي (أي الصفحة اليمنى). */
export function logicalFirstPageForPhysicalIndex(
  index: number,
  orientation: FlipOrientation,
): number {
  if (orientation === 'portrait') return logicalPageForPhysicalIndex(index);
  const start = index - (index % 2);
  return clampPage(LAST_PAGE - start - 1);
}

/** صفحتا الانتشار المنطقيتان عند فهرس فيزيائي (واحدة في الوضع العمودي). */
export function logicalPagesForPhysicalIndex(
  index: number,
  orientation: FlipOrientation,
): number[] {
  const first = logicalFirstPageForPhysicalIndex(index, orientation);
  if (orientation === 'portrait') return [first];
  const second = first + 1;
  return second <= LAST_PAGE ? [first, second] : [first];
}

/** هل يقع فهرس فيزيائي داخل انتشار صفحة منطقية معيّنة؟ */
export function isPhysicalIndexInLogicalSpread(
  index: number,
  targetFirstPage: number,
  orientation: FlipOrientation,
): boolean {
  return logicalPagesForPhysicalIndex(index, orientation).includes(targetFirstPage);
}

const WATCHDOG_SLACK_MS = 600;

/** زمن حركة التقليب (ms) — يُمرَّر للمكتبة وللمهلة في آنٍ واحد. */
export const FLIP_FLIPPING_TIME_MS = 600;

/**
 * متحكم متسلسل: طلب واحد جارٍ والباقي يُدمج في الأحدث. لا يُصدر قلبًا
 * جديدًا قبل أن يقرأ حالة الكتاب `read` أو وصوله للهدف، وإن تعلّق
 * القلب استعاد الموضع بـ `turnToPage`.
 */
export class FlipController {
  private book: FlipBookLike | null = null;
  private readonly flippingTimeMs: number;
  private generation = 0;
  private targetFirstPage: number | null = null;
  private inFlight = false;
  private watchdogTimer: number | null = null;
  private parkedWatchdogTimer: number | null = null;
  /**
   * حالة المكتبة غير موثوقة بعد استرداد: `turnToPage` يحرّك الصفحات
   * دون أن يعيد حالة المكتبة إلى `read` (انظر التعليق أعلاه)، فالطلب
   * التالي يتجاوز حارس `read` مرة واحدة — والمؤشر مرفوع فقط — لينفّذ
   * قلبًا حقيقيًا يعيد المكتبة نفسها إلى `read`. يُمسح عند أول
   * `changeState` حقيقي إلى `read`.
   */
  private stateUntrusted = false;
  /** هل يمسك المستخدم بالكتاب الآن (مؤشر مضغوط — سحب جارٍ)؟ */
  private pointerDown = false;

  constructor(flippingTimeMs = 600) {
    this.flippingTimeMs = flippingTimeMs;
  }

  attach(book: FlipBookLike | null): void {
    this.book = book;
  }

  detach(): void {
    this.clearWatchdog();
    this.clearParkedWatchdog();
    this.book = null;
    this.targetFirstPage = null;
    this.inFlight = false;
    this.stateUntrusted = false;
    this.pointerDown = false;
  }

  /** حالة المكتبة الخام (`read` / `flipping` / `user_fold` …) أو null قبل الارتباط. */
  getBookState(): string | null {
    return this.book === null ? null : this.book.getState();
  }

  /** يُستدعى من `PageSpread` عند ضغط/إفلات المؤشر على الكتاب (سحب حيّ أم لا). */
  setPointerDown(down: boolean): void {
    this.pointerDown = down;
  }

  /** هل يمسك المستخدم بالكتاب الآن؟ */
  isPointerDown(): boolean {
    return this.pointerDown;
  }

  /**
   * مزامنة فورية بلا حركة مع حالة القارئ بعد سحب فاشل/ملغًى: يضع
   * الكتاب على الانتشار المطلوب بـ `turnToPage` ويلغي أي طلب معلّق.
   * لا يعيد حالة المكتبة إلى `read` (المكتبة نفسها لا تفعل ذلك)،
   * فيُعلَّم `stateUntrusted` ليتجاوز الطلب التالي الحارس مرة واحدة.
   */
  resyncToPage(firstPage: number): void {
    const book = this.book;
    if (book === null) return;
    const clamped = clampPage(firstPage);
    this.clearWatchdog();
    this.clearParkedWatchdog();
    try {
      book.turnToPage(physicalIndexForPage(clamped));
    } catch {
      // حتى الاستعادة الفورية فشلت — يُغلق الطلب لئلا يُحبس التقليب.
    }
    this.targetFirstPage = null;
    this.inFlight = false;
    this.stateUntrusted = true;
  }

  /** الصفحة المنطقية الأولى التي يعرضها الكتاب الآن، أو null قبل الارتباط. */
  getCurrentLogicalPage(): number | null {
    const book = this.book;
    if (book === null) return null;
    return logicalFirstPageForPhysicalIndex(
      book.getCurrentPageIndex(),
      book.getOrientation(),
    );
  }

  /** هل يوجد قلب جارٍ أو طلب معلّق؟ */
  isBusy(): boolean {
    return this.inFlight || this.targetFirstPage !== null;
  }

  /** الصفحة المنطقية المستهدفة الآن (جارية أو معلّقة)، أو null. */
  getTarget(): number | null {
    return this.targetFirstPage;
  }

  /** "التالي" منطقيًا (RTL): انتشار للأمام، أو صفحة واحدة في الوضع العمودي. */
  next(): boolean {
    const base = this.targetFirstPage ?? this.getCurrentLogicalPage();
    if (base === null) return false;
    const book = this.book;
    const step = book !== null && book.getOrientation() === 'landscape' ? 2 : 1;
    return this.requestFlipTo(base + step);
  }

  /** "السابق" منطقيًا (RTL): انتشار للخلف، أو صفحة واحدة في الوضع العمودي. */
  prev(): boolean {
    const base = this.targetFirstPage ?? this.getCurrentLogicalPage();
    if (base === null) return false;
    const book = this.book;
    const step = book !== null && book.getOrientation() === 'landscape' ? 2 : 1;
    return this.requestFlipTo(base - step);
  }

  /**
   * اطلب الانتقال إلى انتشار يبدأ بصفحة منطقية معيّنة.
   * يعيد `false` إن كان الكتاب عند الهدف أصلًا أو غير مرتبط؛ وإلا
   * يقلب فورًا أو يعلّق الطلب حتى يفرغ القلب الجاري.
   */
  requestFlipTo(firstPage: number): boolean {
    const book = this.book;
    if (book === null) return false;
    const clamped = clampPage(firstPage);
    const current = this.getCurrentLogicalPage();
    if (current !== null && current === clamped) {
      // الكتاب عند الصفحة المطلوبة أصلًا — إلا إن كان قلبٌ جارٍ نحو
      // هدف آخر، فعندها نعيد الاستهداف (يُنفَّذ عند اكتمال القلب
      // الجاري)، وإلا انتهى الكتاب على الهدف القديم بينما الحالة
      // تقول الجديد.
      if (this.inFlight && this.targetFirstPage !== null && this.targetFirstPage !== clamped) {
        this.targetFirstPage = clamped;
        return true;
      }
      if (!this.inFlight) this.targetFirstPage = null;
      return false;
    }
    this.targetFirstPage = clamped;
    if (this.inFlight) return true;
    const state = book.getState();
    if (!this.stateUntrusted && state !== 'read') {
      // الحالة ليست `read` ولا نعرف أنها عالقة بعد (قلب برمجي جارٍ أو
      // سحب حيّ): يُعلَّق الطلب — لكن مع مهلة مراقبة هذه المرة، فقبل
      // هذا الإصلاح كان التعليق بلا مهلة فيتجمد إلى الأبد إن لم يصل
      // حدث `changeState` إلى `read` إطلاقًا (السحب الفاشل عند الحد).
      this.scheduleParkedWatchdog(clamped);
      return true;
    }
    if (this.stateUntrusted) {
      if (this.pointerDown) {
        // استرداد سابق ترك الحالة غير موثوقة، والمستخدم ممسك بالكتاب
        // الآن — لا ننتزعه منه؛ يُعلَّق الطلب وتُعاد جدولة مهلته.
        this.scheduleParkedWatchdog(clamped);
        return true;
      }
      if (state !== 'read' && state !== 'user_fold') {
        // حالة غير `read` ليست فخّ السحب الفاشل (`flipping` متعثّر
        // مثلًا): لا يُقاطَع قلبٌ متحرك محتمل — تُجدول المهلة بدلًا
        // من التنفيذ الفوري.
        this.scheduleParkedWatchdog(clamped);
        return true;
      }
      // فخّ السحب الفاشل (`user_fold` بلا `calc`، والمؤشر مرفوع):
      // لا حركة جارية تُقاطَع — `flip()` يبدأ قلبًا حقيقيًا ينتهي
      // بـ `read` فيعيد المكتبة نفسها إلى الحالة الصحيحة.
      this.stateUntrusted = false;
    }
    this.executeFlip(clamped);
    return true;
  }

  /**
   * يُستدعى من حدث `flip` في المكتبة عند كل اكتمال قلب: إن كان
   * الفهرس الجديد هو الهدف أُغلق الطلب، وإلا بقي معلّقًا (تقدّم وسيط).
   */
  notifyFlip(physicalIndex: number): void {
    const book = this.book;
    const target = this.targetFirstPage;
    if (target === null) return;
    const orientation = book === null ? 'landscape' : book.getOrientation();
    if (isPhysicalIndexInLogicalSpread(physicalIndex, target, orientation)) {
      this.clearWatchdog();
      this.targetFirstPage = null;
      this.inFlight = false;
    }
  }

  /**
   * يُستدعى من حدث `changeState`: عند `read` يُنفَّذ الطلب المعلّق
   * (أو يُعاد تنفيذ الهدف إن لم يصل إليه القلب السابق).
   */
  notifyState(state: string): void {
    if (state !== 'read') return;
    // عودة حقيقية إلى `read` من المكتبة — حالتها موثوقة من جديد.
    this.stateUntrusted = false;
    const target = this.targetFirstPage;
    if (target === null) {
      this.inFlight = false;
      return;
    }
    const current = this.getCurrentLogicalPage();
    if (current !== null && current === target) {
      this.clearWatchdog();
      this.targetFirstPage = null;
      this.inFlight = false;
      return;
    }
    this.inFlight = false;
    this.executeFlip(target);
  }

  private executeFlip(firstPage: number): void {
    const book = this.book;
    if (book === null) return;
    this.generation += 1;
    const generation = this.generation;
    this.inFlight = true;
    this.targetFirstPage = firstPage;
    const physical = physicalIndexForPage(firstPage);
    try {
      // الانتشار المجاور مباشرة يُقلب بالاتجاه نفسه (flipPrev للتالي
      // منطقيًا، flipNext للسابق) — هذا موضع التعليق المُبلَّغ عنه،
      // فيُختبَر صراحةً؛ والقفز البعيد يمرّ بـ flip() الذي يقلب قفزة
      // واحدة متحركة من الانتشار المجاور للهدف.
      const orientation = book.getOrientation();
      const spreadSize = orientation === 'landscape' ? 2 : 1;
      const currentStart =
        orientation === 'landscape'
          ? book.getCurrentPageIndex() - (book.getCurrentPageIndex() % 2)
          : book.getCurrentPageIndex();
      const targetStart =
        orientation === 'landscape' ? physical - (physical % 2) : physical;
      if (targetStart === currentStart - spreadSize) book.flipPrev();
      else if (targetStart === currentStart + spreadSize) book.flipNext();
      else book.flip(physical);
    } catch {
      this.recover(firstPage);
      return;
    }
    this.scheduleWatchdog(firstPage, generation);
  }

  /** قلبٌ لم يُكمل خلال المهلة: استعادة فورية بلا حركة ثم إغلاق الطلب. */
  private recover(firstPage: number): void {
    const book = this.book;
    if (book === null) return;
    try {
      book.turnToPage(physicalIndexForPage(firstPage));
    } catch {
      // حتى الاستعادة الفورية فشلت — يُغلق الطلب لئلا يُحبس التقليب.
    }
    this.clearWatchdog();
    this.clearParkedWatchdog();
    this.targetFirstPage = null;
    this.inFlight = false;
    // `turnToPage` لا يعيد حالة المكتبة إلى `read`، فتبقى غير موثوقة
    // حتى يعيد قلبٌ حقيقي (أو حدث `changeState`) تأكيدها.
    this.stateUntrusted = true;
  }

  /**
   * مهلة الطلب المعلّق (لم يُنفَّذ لأن الحالة ليست `read`): إن بقي
   * الطلب معلّقًا بعد `flippingTime + 600ms` فلا حدث `flip` ولا
   * `changeState` قادم — الحالة عالقة (السحب الفاشل عند الحد) —
   * فيُستعاد الهدف فورًا. أثناء إمساك المستخدم بالكتاب تُعاد
   * الجدولة بدل الاسترداد.
   */
  private scheduleParkedWatchdog(firstPage: number): void {
    this.clearParkedWatchdog();
    this.parkedWatchdogTimer = window.setTimeout(() => {
      this.parkedWatchdogTimer = null;
      if (this.targetFirstPage !== firstPage || this.inFlight) return;
      const book = this.book;
      if (book === null) return;
      if (this.pointerDown) {
        this.scheduleParkedWatchdog(firstPage);
        return;
      }
      if (book.getState() === 'read') {
        this.executeFlip(firstPage);
        return;
      }
      this.recover(firstPage);
    }, this.flippingTimeMs + WATCHDOG_SLACK_MS);
  }

  private clearParkedWatchdog(): void {
    if (this.parkedWatchdogTimer !== null) {
      window.clearTimeout(this.parkedWatchdogTimer);
      this.parkedWatchdogTimer = null;
    }
  }

  private scheduleWatchdog(firstPage: number, generation: number): void {
    this.clearWatchdog();
    this.watchdogTimer = window.setTimeout(() => {
      if (generation !== this.generation || this.targetFirstPage !== firstPage) return;
      const current = this.getCurrentLogicalPage();
      if (current !== null && current === firstPage) {
        this.clearWatchdog();
        this.targetFirstPage = null;
        this.inFlight = false;
        return;
      }
      this.recover(firstPage);
    }, this.flippingTimeMs + WATCHDOG_SLACK_MS);
  }

  private clearWatchdog(): void {
    if (this.watchdogTimer !== null) {
      window.clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
  }
}
