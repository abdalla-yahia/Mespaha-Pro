import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FlipController,
  isFlipBookLike,
  logicalFirstPageForPhysicalIndex,
  logicalPagesForPhysicalIndex,
  physicalIndexForPage,
  logicalPageForPhysicalIndex,
  physicalSpreadStartForPages,
  type FlipBookLike,
  type FlipOrientation,
} from '../utils/flipController';

describe('RTL mapping — children are fully reversed (physical 0 = page 604)', () => {
  it('maps logical pages to physical indices', () => {
    expect(physicalIndexForPage(1)).toBe(603);
    expect(physicalIndexForPage(2)).toBe(602);
    expect(physicalIndexForPage(3)).toBe(601);
    expect(physicalIndexForPage(604)).toBe(0);
    expect(physicalIndexForPage(0)).toBe(603);
    expect(physicalIndexForPage(999)).toBe(0);
  });

  it('maps physical indices back to logical pages', () => {
    expect(logicalPageForPhysicalIndex(603)).toBe(1);
    expect(logicalPageForPhysicalIndex(602)).toBe(2);
    expect(logicalPageForPhysicalIndex(0)).toBe(604);
  });

  it('finds the physical spread start for a logical spread', () => {
    expect(physicalSpreadStartForPages([1, 2])).toBe(602);
    expect(physicalSpreadStartForPages([3, 4])).toBe(600);
    expect(physicalSpreadStartForPages([603, 604])).toBe(0);
    expect(physicalSpreadStartForPages([5])).toBe(599);
  });

  it('reads the logical first (right-hand) page of a physical spread', () => {
    expect(logicalFirstPageForPhysicalIndex(602, 'landscape')).toBe(1);
    expect(logicalFirstPageForPhysicalIndex(600, 'landscape')).toBe(3);
    expect(logicalFirstPageForPhysicalIndex(0, 'landscape')).toBe(603);
    expect(logicalFirstPageForPhysicalIndex(603, 'portrait')).toBe(1);
    expect(logicalFirstPageForPhysicalIndex(599, 'portrait')).toBe(5);
  });

  it('lists the logical pages of a physical spread', () => {
    expect(logicalPagesForPhysicalIndex(602, 'landscape')).toEqual([1, 2]);
    expect(logicalPagesForPhysicalIndex(0, 'landscape')).toEqual([603, 604]);
    expect(logicalPagesForPhysicalIndex(599, 'portrait')).toEqual([5]);
  });
});

describe('isFlipBookLike', () => {
  it('accepts a full book and rejects partial/null values', () => {
    const full = {
      flipNext: () => undefined,
      flipPrev: () => undefined,
      flip: () => undefined,
      turnToPage: () => undefined,
      getCurrentPageIndex: () => 0,
      getPageCount: () => 604,
      getState: () => 'read',
      getOrientation: () => 'landscape' as FlipOrientation,
    };
    expect(isFlipBookLike(full)).toBe(true);
    expect(isFlipBookLike(null)).toBe(false);
    expect(isFlipBookLike({ flipNext: () => undefined })).toBe(false);
    expect(isFlipBookLike('x')).toBe(false);
  });
});

/**
 * كتاب وهمي: `flip` يبدأ قلبًا ولا يُكمله إلا عند استدعاء
 * `completeFlip` (أو أبدًا — لمحاكاة التعليق)، و`turnToPage` فوري.
 * في الوضع الأفقي الانتشار صفحتان، وفي العمودي صفحة واحدة.
 */
class FakeBook implements FlipBookLike {
  currentIndex: number;
  /** حالات المكتبة الحقيقية: `read` / `flipping` / `user_fold` / `fold_corner`. */
  state = 'read';
  orientation: FlipOrientation;
  flipCalls: number[] = [];
  flipNextCalls = 0;
  flipPrevCalls = 0;
  turnToCalls: number[] = [];
  /** إن كان false فالقلب لا يُكمل أبدًا (stall) حتى يُستدعى completeFlip. */
  autoComplete = true;
  private pendingPhysical: number | null = null;

  constructor(startLogicalPage = 1, orientation: FlipOrientation = 'landscape') {
    this.orientation = orientation;
    this.currentIndex =
      orientation === 'landscape'
        ? physicalSpreadStartForPages([startLogicalPage, startLogicalPage + 1])
        : physicalIndexForPage(startLogicalPage);
  }

  flipNext(): void {
    this.flipNextCalls += 1;
    this.beginFlip(this.currentIndex + (this.orientation === 'landscape' ? 2 : 1));
  }

  flipPrev(): void {
    this.flipPrevCalls += 1;
    this.beginFlip(this.currentIndex - (this.orientation === 'landscape' ? 2 : 1));
  }

  flip(page: number): void {
    this.flipCalls.push(page);
    this.beginFlip(page);
  }

  turnToPage(page: number): void {
    this.turnToCalls.push(page);
    this.currentIndex =
      this.orientation === 'landscape' ? page - (page % 2) : page;
    // عمدًا لا يعيد الحالة إلى `read`: المكتبة الحقيقية (`pages.show`)
    // تحرّك الصفحات دون أن تمسّ حالة المتحكم — وهذا أصل فخّ السحب
    // الفاشل عند الحد.
    this.pendingPhysical = null;
  }

  getCurrentPageIndex(): number {
    return this.currentIndex;
  }

  getPageCount(): number {
    return 604;
  }

  getState(): string {
    return this.state;
  }

  getOrientation(): FlipOrientation {
    return this.orientation;
  }

  private beginFlip(targetPhysical: number): void {
    const spreadStart =
      this.orientation === 'landscape' ? targetPhysical - (targetPhysical % 2) : targetPhysical;
    this.pendingPhysical = spreadStart;
    this.state = 'flipping';
    if (this.autoComplete) this.completeFlip();
  }

  /** يُكمل القلب المعلّق (كما تفعل المكتبة عند انتهاء الحركة). */
  completeFlip(): void {
    if (this.pendingPhysical === null) return;
    this.currentIndex = this.pendingPhysical;
    this.pendingPhysical = null;
    this.state = 'read';
  }
}

describe('FlipController', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('logical next is physical flipPrev, logical prev is physical flipNext (RTL)', () => {
    const book = new FakeBook(1, 'landscape');
    const controller = new FlipController(600);
    controller.attach(book);
    expect(controller.next()).toBe(true);
    expect(book.flipPrevCalls).toBe(1);
    expect(book.flipNextCalls).toBe(0);
    expect(controller.getCurrentLogicalPage()).toBe(3);
    // المكتبة الحقيقية تُطلق حدثي flip/changeState عند الاكتمال.
    controller.notifyFlip(book.getCurrentPageIndex());
    controller.notifyState('read');

    expect(controller.prev()).toBe(true);
    expect(book.flipNextCalls).toBe(1);
    expect(controller.getCurrentLogicalPage()).toBe(1);
  });

  it('does nothing when already on the requested spread', () => {
    const book = new FakeBook(1, 'landscape');
    const controller = new FlipController(600);
    controller.attach(book);
    expect(controller.requestFlipTo(1)).toBe(false);
    expect(book.flipCalls).toEqual([]);
  });

  it('flips to a far page with one animated flip call', () => {
    const book = new FakeBook(1, 'landscape');
    const controller = new FlipController(600);
    controller.attach(book);
    expect(controller.requestFlipTo(101)).toBe(true);
    expect(book.flipCalls).toEqual([physicalIndexForPage(101)]);
    expect(controller.getCurrentLogicalPage()).toBe(101);
  });

  it('serialises rapid requests: the second waits for the first to finish', () => {
    const book = new FakeBook(1, 'landscape');
    book.autoComplete = false;
    const controller = new FlipController(600);
    controller.attach(book);
    expect(controller.requestFlipTo(3)).toBe(true);
    expect(book.flipPrevCalls).toBe(1);
    expect(book.flipCalls).toEqual([]);
    // طلب ثانٍ أثناء قلب جارٍ: يُعلَّق ولا يُصدر قلبًا جديدًا.
    expect(controller.requestFlipTo(5)).toBe(true);
    expect(book.flipPrevCalls).toBe(1);
    expect(controller.isBusy()).toBe(true);
    // اكتمال القلب الأول يُنفّذ المعلّق (انتشار مجاور ثانٍ → flipPrev ثانٍ).
    book.completeFlip();
    controller.notifyFlip(book.getCurrentPageIndex());
    controller.notifyState('read');
    expect(book.flipPrevCalls).toBe(2);
    expect(book.flipCalls).toEqual([]);
    book.completeFlip();
    controller.notifyFlip(book.getCurrentPageIndex());
    controller.notifyState('read');
    expect(controller.getCurrentLogicalPage()).toBe(5);
    expect(controller.isBusy()).toBe(false);
  });

  it('consecutive flipPrev (logical next) calls do not stall: each executes in turn', () => {
    const book = new FakeBook(1, 'landscape');
    book.autoComplete = false;
    const controller = new FlipController(600);
    controller.attach(book);
    expect(controller.next()).toBe(true);
    expect(controller.next()).toBe(true);
    expect(book.flipPrevCalls).toBe(1);
    book.completeFlip();
    controller.notifyFlip(book.getCurrentPageIndex());
    controller.notifyState('read');
    expect(book.flipPrevCalls).toBe(2);
    book.completeFlip();
    controller.notifyFlip(book.getCurrentPageIndex());
    controller.notifyState('read');
    expect(controller.getCurrentLogicalPage()).toBe(5);
  });

  it('retargets when the reader goes back while a flip is still in flight', () => {
    const book = new FakeBook(1, 'landscape');
    book.autoComplete = false;
    const controller = new FlipController(600);
    controller.attach(book);
    controller.requestFlipTo(3);
    // القارئ عاد إلى 1 قبل اكتمال القلب إلى 3.
    expect(controller.requestFlipTo(1)).toBe(true);
    book.completeFlip();
    controller.notifyFlip(book.getCurrentPageIndex());
    controller.notifyState('read');
    // يُعاد القلب إلى 1 بدل البقاء على 3 (انتشار مجاور للخلف → flipNext).
    expect(book.flipNextCalls).toBe(1);
    book.completeFlip();
    controller.notifyFlip(book.getCurrentPageIndex());
    expect(controller.getCurrentLogicalPage()).toBe(1);
  });

  it('watchdog recovers a stalled flip with turnToPage', () => {
    const book = new FakeBook(1, 'landscape');
    book.autoComplete = false;
    const controller = new FlipController(600);
    controller.attach(book);
    controller.requestFlipTo(5);
    expect(controller.getCurrentLogicalPage()).toBe(1);
    expect(book.turnToCalls).toEqual([]);
    vi.advanceTimersByTime(600 + 600);
    expect(book.turnToCalls).toEqual([physicalIndexForPage(5)]);
    expect(controller.getCurrentLogicalPage()).toBe(5);
    expect(controller.isBusy()).toBe(false);
  });

  it('watchdog recovers a stalled flipPrev (logical next) the same way', () => {
    const book = new FakeBook(1, 'landscape');
    book.autoComplete = false;
    const controller = new FlipController(600);
    controller.attach(book);
    controller.next();
    expect(book.flipPrevCalls).toBe(1);
    vi.advanceTimersByTime(600 + 600);
    expect(book.turnToCalls).toEqual([physicalIndexForPage(3)]);
    expect(controller.getCurrentLogicalPage()).toBe(3);
  });

  it('does not recover when the flip completes before the watchdog', () => {
    const book = new FakeBook(1, 'landscape');
    book.autoComplete = false;
    const controller = new FlipController(600);
    controller.attach(book);
    controller.requestFlipTo(3);
    book.completeFlip();
    controller.notifyFlip(book.getCurrentPageIndex());
    vi.advanceTimersByTime(600 + 600);
    expect(book.turnToCalls).toEqual([]);
  });

  it('a request parked while the library state is stuck recovers via the parked watchdog', () => {
    const book = new FakeBook(1, 'landscape');
    // سحب فاشل عند الحد في المكتبة الحقيقية: الحالة `user_fold` بلا
    // حدث `flip` ولا عودة إلى `read` إطلاقًا.
    book.state = 'user_fold';
    const controller = new FlipController(600);
    controller.attach(book);
    expect(controller.requestFlipTo(299)).toBe(true);
    expect(book.flipCalls).toEqual([]);
    expect(book.flipPrevCalls).toBe(0);
    expect(book.turnToCalls).toEqual([]);
    vi.advanceTimersByTime(600 + 600);
    expect(book.turnToCalls).toEqual([physicalIndexForPage(299)]);
    expect(controller.getCurrentLogicalPage()).toBe(299);
    expect(controller.isBusy()).toBe(false);
    // الحالة ما زالت `user_fold`، لكن الطلب التالي يتجاوز الحارس
    // (المؤشر مرفوع) فينفّذ قلبًا حقيقيًا يعيد المكتبة إلى `read`.
    expect(controller.requestFlipTo(301)).toBe(true);
    expect(book.flipPrevCalls).toBe(1);
    controller.notifyFlip(book.getCurrentPageIndex());
    controller.notifyState('read');
    expect(controller.getCurrentLogicalPage()).toBe(301);
    expect(controller.isBusy()).toBe(false);
  });

  it('the parked watchdog waits while the pointer is held down', () => {
    const book = new FakeBook(1, 'landscape');
    book.state = 'user_fold';
    const controller = new FlipController(600);
    controller.attach(book);
    controller.setPointerDown(true);
    expect(controller.requestFlipTo(299)).toBe(true);
    vi.advanceTimersByTime(600 + 600);
    expect(book.turnToCalls).toEqual([]);
    vi.advanceTimersByTime(600 + 600);
    expect(book.turnToCalls).toEqual([]);
    controller.setPointerDown(false);
    vi.advanceTimersByTime(600 + 600);
    expect(book.turnToCalls).toEqual([physicalIndexForPage(299)]);
  });

  it('resyncToPage restores the book after a failed drag and lets the next request bypass the stuck state', () => {
    const book = new FakeBook(1, 'landscape');
    book.state = 'user_fold';
    const controller = new FlipController(600);
    controller.attach(book);
    controller.resyncToPage(1);
    expect(book.turnToCalls).toEqual([physicalIndexForPage(1)]);
    expect(controller.isBusy()).toBe(false);
    expect(controller.requestFlipTo(3)).toBe(true);
    expect(book.flipPrevCalls).toBe(1);
  });

  it('a request parked in a stalled flipping state recovers via turnToPage', () => {
    const book = new FakeBook(1, 'landscape');
    book.autoComplete = false;
    const controller = new FlipController(600);
    controller.attach(book);
    controller.requestFlipTo(3);
    expect(book.flipPrevCalls).toBe(1);
    // القلب البرمجي تعلّق (لا اكتمال): مهلته تستعيده.
    vi.advanceTimersByTime(600 + 600);
    expect(book.turnToCalls).toEqual([physicalIndexForPage(3)]);
    // الحالة ما زالت `flipping` بعد الاسترداد — الطلب التالي يُعلَّق
    // لكن مهلته تستعيده بدل التجمد إلى الأبد.
    expect(controller.requestFlipTo(5)).toBe(true);
    expect(book.flipCalls).toEqual([]);
    vi.advanceTimersByTime(600 + 600);
    expect(book.turnToCalls).toEqual([physicalIndexForPage(3), physicalIndexForPage(5)]);
    expect(controller.getCurrentLogicalPage()).toBe(5);
    expect(controller.isBusy()).toBe(false);
  });

  it('returns false without a book and reports portrait steps of one page', () => {
    const controller = new FlipController(600);
    expect(controller.requestFlipTo(5)).toBe(false);
    expect(controller.getCurrentLogicalPage()).toBeNull();
    const book = new FakeBook(10, 'portrait');
    controller.attach(book);
    expect(controller.next()).toBe(true);
    expect(controller.getCurrentLogicalPage()).toBe(11);
  });
});
