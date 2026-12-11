import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MoshafPage } from '../pages/MoshafPage';
import type { HafsAyahRow } from '../types/moshaf.types';

// الصفحة الكاملة تبني كتاب التقليب (604 صفحة) في jsdom — بطيئة
// بطبيعتها، وتتجاوز مهلة 5ث الافتراضية عند تشغيل الملفات متوازيةً.
vi.setConfig({ testTimeout: 15_000 });

function mockMatchMedia() {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
}

/** عنصر صوت وهمي يُستبدل به `Audio` العام: play() متزامن ويطلق playing فورًا. */
class FakeAudioElement {
  static instances: FakeAudioElement[] = [];
  src = '';
  volume = 1;
  muted = false;
  preload = '';
  currentTime = 0;
  play = vi.fn(() => {
    this.emit('playing');
    return Promise.resolve();
  });
  pause = vi.fn();
  load = vi.fn();
  removeAttribute = vi.fn();
  private listeners = new Map<string, Array<() => void>>();

  constructor() {
    FakeAudioElement.instances.push(this);
  }

  addEventListener(type: string, handler: () => void) {
    const list = this.listeners.get(type) ?? [];
    list.push(handler);
    this.listeners.set(type, list);
  }

  removeEventListener(type: string, handler: () => void) {
    const list = this.listeners.get(type) ?? [];
    this.listeners.set(
      type,
      list.filter((item) => item !== handler),
    );
  }

  emit(type: string) {
    for (const handler of this.listeners.get(type) ?? []) handler();
  }
}

/** 6236 valid hafs rows (the schema requires exactly 6236). */
function makeHafsRows(): HafsAyahRow[] {
  // صفوف واقعية: كل (سورة، آية) فريد — كما في Quran-hafs.json الحقيقي —
  // حتى تكون خريطة `سورة:آية ← صفحة` بلا غموض (الصفوف المكررة تجعل
  // آخر ظهور يفوز في `buildAyahPageMap` فينقل الصوت لصفحة خاطئة).
  return Array.from({ length: 6236 }, (_, i) => ({
    id: i + 1,
    jozz: 1,
    page: (i % 604) + 1,
    sura_no: (i % 114) + 1,
    sura_name_ar: 'الفاتحة',
    aya_no: Math.floor(i / 114) + 1,
    aya_text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    aya_text_emlaey: 'بسم الله الرحمن الرحيم',
  }));
}

function renderPage(probeAssets: () => Promise<void>) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/moshaf']}>
        <MoshafPage probeAssets={probeAssets} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('MoshafPage', () => {
  beforeEach(() => {
    mockMatchMedia();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows a clear message (never a blank page) when assets are missing', async () => {
    const probeAssets = vi.fn().mockRejectedValue(new Error('تعذّر العثور على صور صفحات المصحف.'));
    renderPage(probeAssets);
    await waitFor(() => expect(screen.getByText('صور المصحف غير موجودة بعد')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'إعادة المحاولة' })).toBeInTheDocument();
  });

  it('retries the probe from the error state', async () => {
    const probeAssets = vi
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValue(undefined);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(makeHafsRows()),
      }),
    );
    renderPage(probeAssets);
    await waitFor(() => expect(screen.getByText('صور المصحف غير موجودة بعد')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    await waitFor(() => expect(screen.getByText('المصحف')).toBeInTheDocument());
    expect(probeAssets).toHaveBeenCalledTimes(2);
  });

  it('jumps to the typed page from the toolbar', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(makeHafsRows()),
      }),
    );
    renderPage(probeAssets);
    await waitFor(() => expect(screen.getByText('المصحف')).toBeInTheDocument());
    const input = screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة');
    fireEvent.change(input, { target: { value: '300' } });
    fireEvent.click(screen.getByRole('button', { name: 'اذهب' }));
    // الحقل يُعاد ضبطه على الصفحة الحالية عند كل تنقّل (key={page})،
    // والتخزين يحفظها — وكلاهما يعكس الصفحة فعلًا لا مجرد وجود الصورة
    // في DOM (الانتشار الجديد يبني كل الصفحات الـ 604).
    await waitFor(() =>
      expect(screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة').value).toBe('300'),
    );
    expect(window.localStorage.getItem('moshaf_page')).toBe('300');
  });

  it('invalid jumps show Arabic errors and never navigate', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(makeHafsRows()),
      }),
    );
    renderPage(probeAssets);
    await waitFor(() => expect(screen.getByText('المصحف')).toBeInTheDocument());
    const input = screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة');
    const go = screen.getByRole('button', { name: 'اذهب' });
    // حارس انحدار للعيب 3: الحقل نص (لا `number`) والنموذج بلا تحقق
    // أصلي، حتى تصل القيم غير الصالحة إلى كود التطبيق.
    expect(input).toHaveAttribute('type', 'text');
    expect(input.closest('form')).toHaveAttribute('novalidate');
    // 700: خارج النطاق — رسالة عربية بلا تنقّل.
    fireEvent.change(input, { target: { value: '700' } });
    fireEvent.click(go);
    await waitFor(() => expect(screen.getByText('رقم الصفحة بين 1 و 604')).toBeInTheDocument());
    expect(screen.getByRole('alert')).toHaveTextContent('رقم الصفحة بين 1 و 604');
    // abc: لا يمكن كتابتها في حقل `number` أصلًا — هنا تصل للتحقق.
    fireEvent.change(input, { target: { value: 'abc' } });
    fireEvent.click(go);
    await waitFor(() => expect(screen.getByText('اكتب رقمًا صحيحًا فقط')).toBeInTheDocument());
    // فارغ.
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.click(go);
    await waitFor(() => expect(screen.getByText('اكتب رقم الصفحة أولًا')).toBeInTheDocument());
    // لم يحدث أي تنقّل طوال المحاولات الثلاث.
    expect(window.localStorage.getItem('moshaf_page')).toBeNull();
    expect(screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة').value).toBe('');
  });

  it('navigates to a sura and to a juz from the toolbar selects', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(makeHafsRows()),
      }),
    );
    renderPage(probeAssets);
    await waitFor(() => expect(screen.getByText('المصحف')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('السورة'), { target: { value: '18' } });
    await waitFor(() =>
      expect(screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة').value).toBe('293'),
    );
    expect(window.localStorage.getItem('moshaf_page')).toBe('293');
    fireEvent.change(screen.getByLabelText('الجزء'), { target: { value: '30' } });
    await waitFor(() =>
      expect(screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة').value).toBe('582'),
    );
    expect(window.localStorage.getItem('moshaf_page')).toBe('582');
  });

  it('a search result navigates to its exact page', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    const rows = makeHafsRows();
    rows[0] = {
      id: 1,
      jozz: 1,
      page: 300,
      sura_no: 2,
      sura_name_ar: 'البقرة',
      aya_no: 255,
      aya_text: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ',
      aya_text_emlaey: 'الله لا إله إلا هو الحي القيوم',
    };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(rows),
      }),
    );
    // jsdom has no real audio playback; the search selection starts recitation.
    vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    renderPage(probeAssets);
    await waitFor(() => expect(screen.getByText('المصحف')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'بحث' }));
    // النوع search له دور searchbox؛ والاسم يأتي من <label> (القسم نفسه
    // يحمل نفس النص في aria-label فيُطابق getByLabelText مرتين).
    const searchInput = screen.getByRole('searchbox', { name: 'البحث في القرآن' });
    fireEvent.change(searchInput, { target: { value: 'القيوم' } });
    const searchForm = searchInput.closest('form');
    expect(searchForm).not.toBeNull();
    fireEvent.submit(searchForm as HTMLFormElement);
    const resultButton = await screen.findByRole('button', {
      name: 'سورة البقرة — الآية 255 — صفحة 300',
    });
    fireEvent.click(resultButton);
    await waitFor(() =>
      expect(screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة').value).toBe('300'),
    );
    expect(window.localStorage.getItem('moshaf_page')).toBe('300');
  });

  it('navigates to a sura and to a juz from the sidebar index (goToSura/goToJuz)', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(makeHafsRows()),
      }),
    );
    renderPage(probeAssets);
    await waitFor(() => expect(screen.getByText('المصحف')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'الفهرس' }));
    fireEvent.click(screen.getByRole('button', { name: 'الانتقال إلى سورة الكهف' }));
    await waitFor(() =>
      expect(screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة').value).toBe('293'),
    );
    expect(window.localStorage.getItem('moshaf_page')).toBe('293');
    fireEvent.click(screen.getByRole('button', { name: 'الفهرس' }));
    fireEvent.click(screen.getByRole('button', { name: 'الانتقال إلى الجزء الثلاثون' }));
    await waitFor(() =>
      expect(screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة').value).toBe('582'),
    );
    expect(window.localStorage.getItem('moshaf_page')).toBe('582');
  });

  it('bottom nav is wired to the same navigation logic and honours the end bounds', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(makeHafsRows()),
      }),
    );
    renderPage(probeAssets);
    await waitFor(() => expect(screen.getByText('المصحف')).toBeInTheDocument());
    const bottomNav = screen.getByRole('navigation', { name: 'التنقل بين الصفحات' });
    // الصفحة 1: "السابق" معطّل في الشريط العلوي والسفلي معًا، و"التالي" يعمل.
    expect(screen.getAllByRole('button', { name: 'الصفحة السابقة' })).toHaveLength(2);
    for (const button of screen.getAllByRole('button', { name: 'الصفحة السابقة' })) {
      expect(button).toBeDisabled();
    }
    expect(within(bottomNav).getByText('صفحة 1 من 604')).toBeInTheDocument();
    fireEvent.click(within(bottomNav).getByRole('button', { name: 'الصفحة التالية' }));
    await waitFor(() => expect(within(bottomNav).getByText('صفحة 2 من 604')).toBeInTheDocument());
    expect(window.localStorage.getItem('moshaf_page')).toBe('2');
    // الصفحة 604: "التالي" معطّل في الشريطين معًا، و"السابق" يعمل.
    const input = screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة');
    fireEvent.change(input, { target: { value: '604' } });
    fireEvent.click(screen.getByRole('button', { name: 'اذهب' }));
    await waitFor(() => expect(within(bottomNav).getByText('صفحة 604 من 604')).toBeInTheDocument());
    for (const button of screen.getAllByRole('button', { name: 'الصفحة التالية' })) {
      expect(button).toBeDisabled();
    }
    expect(within(bottomNav).getByRole('button', { name: 'الصفحة السابقة' })).toBeEnabled();
  });

  it('a page jump during playback restarts recitation from the new page first ayah', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    FakeAudioElement.instances.length = 0;
    vi.stubGlobal('Audio', FakeAudioElement);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(makeHafsRows()),
      }),
    );
    renderPage(probeAssets);
    await waitFor(() => expect(screen.getByText('المصحف')).toBeInTheDocument());
    const playButton = screen.getByRole('button', { name: 'تشغيل التلاوة' });
    await waitFor(() => expect(playButton).toBeEnabled());
    fireEvent.click(playButton);
    const audio = FakeAudioElement.instances[0];
    expect(audio).toBeDefined();
    await waitFor(() => expect(screen.getByText('سورة الفاتحة — الآية 1')).toBeInTheDocument());
    const input = screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة');
    fireEvent.change(input, { target: { value: '300' } });
    fireEvent.click(screen.getByRole('button', { name: 'اذهب' }));
    await waitFor(() =>
      expect(screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة').value).toBe('300'),
    );
    // أول آية في الصفحة 300 عند الفهرس المزيف: السورة 72 الآية 3
    // (i=299: sura=(299%114)+1=72، aya=floor(299/114)+1=3) — بلا بسملة،
    // فملف الصوت 072003.mp3 بالقارئ الافتراضي، والصفحة تبقى 300.
    await waitFor(() => expect(audio?.src).toContain('072003.mp3'));
    expect(audio?.play.mock.calls.length).toBeGreaterThan(1);
    expect(window.localStorage.getItem('moshaf_page')).toBe('300');
  });

  it('an index sura jump during playback restarts recitation from that sura first page', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    FakeAudioElement.instances.length = 0;
    vi.stubGlobal('Audio', FakeAudioElement);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(makeHafsRows()),
      }),
    );
    renderPage(probeAssets);
    await waitFor(() => expect(screen.getByText('المصحف')).toBeInTheDocument());
    const playButton = screen.getByRole('button', { name: 'تشغيل التلاوة' });
    await waitFor(() => expect(playButton).toBeEnabled());
    fireEvent.click(playButton);
    const audio = FakeAudioElement.instances[0];
    expect(audio).toBeDefined();
    await waitFor(() => expect(screen.getByText('سورة الفاتحة — الآية 1')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'الفهرس' }));
    fireEvent.click(screen.getByRole('button', { name: 'الانتقال إلى سورة الكهف' }));
    await waitFor(() =>
      expect(screen.getByLabelText<HTMLInputElement>('اذهب إلى صفحة').value).toBe('293'),
    );
    // أول آية في صفحة 293 عند الفهرس المزيف: السورة 65 الآية 3
    // (i=292: sura=(292%114)+1=65، aya=floor(292/114)+1=3) — بلا بسملة.
    await waitFor(() => expect(audio?.src).toContain('065003.mp3'));
    expect(window.localStorage.getItem('moshaf_page')).toBe('293');
  });
});
