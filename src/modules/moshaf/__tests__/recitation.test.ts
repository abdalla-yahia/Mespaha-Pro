import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildBasmallaUrl } from '../constants/assets';
import { DEFAULT_RECITER, findReciter } from '../constants/reciters';
import { useRecitation } from '../hooks/useRecitation';
import { buildAyahAudioUrl, needsBasmalla, pad3 } from '../services/recitation';
import type { AyahRef } from '../types/moshaf.types';

describe('pad3', () => {
  it('zero-pads to 3 digits', () => {
    expect(pad3(1)).toBe('001');
    expect(pad3(9)).toBe('009');
    expect(pad3(10)).toBe('010');
    expect(pad3(114)).toBe('114');
    expect(pad3(286)).toBe('286');
  });
});

describe('buildAyahAudioUrl — legacy archive.org patterns', () => {
  it('builds the generic per-sura zip URL for the default reciter', () => {
    expect(buildAyahAudioUrl(DEFAULT_RECITER, 1, 1)).toBe(
      'https://archive.org/download/alfirdwsiy2018_gmav_201807/001.zip/001001.mp3',
    );
    expect(buildAyahAudioUrl(DEFAULT_RECITER, 2, 255)).toBe(
      'https://archive.org/download/alfirdwsiy2018_gmav_201807/002.zip/002255.mp3',
    );
  });

  it('uses the generic pattern for Minshawi murattal', () => {
    const reciter = findReciter('minshawi-murattal');
    expect(buildAyahAudioUrl(reciter, 114, 6)).toBe(
      'https://archive.org/download/128kb____--mp3-------full-----quran----6236---ayaat-----__verse--by---verse---/114.zip/114006.mp3',
    );
  });

  it('uses the zip-name override for Hosary-radio (spaces encoded)', () => {
    const reciter = findReciter('hosary-radio');
    expect(buildAyahAudioUrl(reciter, 1, 1)).toBe(
      'https://archive.org/download/64kb-alhosary-qasr-almonfasel-radio-6236-ayah/' +
        '64kb%20-%20alhosary--qasr--almonfasel----radio%20%20-6236--ayah.zip/001001.mp3',
    );
  });

  it('uses the zip-name override for Mustafa Ismail (Arabic encoded)', () => {
    const reciter = findReciter('mustafa-ismail');
    const url = buildAyahAudioUrl(reciter, 1, 1);
    expect(url.startsWith('https://archive.org/download/128kb_202210/')).toBe(true);
    expect(url.endsWith('/001001.mp3')).toBe(true);
    expect(url).toContain('%D9%85%D8%B5%D8%B7%D9%81%D9%89');
    expect(url).not.toContain(' ');
  });
});

describe('findReciter', () => {
  it('falls back to the default reciter for unknown ids', () => {
    expect(findReciter('no-such-reciter')).toBe(DEFAULT_RECITER);
    expect(findReciter('')).toBe(DEFAULT_RECITER);
  });
});

describe('needsBasmalla', () => {
  it('reads the basmalla before ayah 1 of every sura except At-Tawba', () => {
    expect(needsBasmalla(1)).toBe(true);
    expect(needsBasmalla(2)).toBe(true);
    expect(needsBasmalla(114)).toBe(true);
    expect(needsBasmalla(9)).toBe(false);
  });
});

/** عنصر صوت وهمي يسجّل المصدر والتشغيل ويطلق الأحداث يدويًا. */
class FakeAudio {
  src = '';
  volume = 1;
  muted = false;
  currentTime = 0;
  preload = '';
  playCalls = 0;
  pauseCalls = 0;
  loadCalls = 0;
  private listeners = new Map<string, Array<() => void>>();

  addEventListener(type: string, listener: () => void): void {
    const list = this.listeners.get(type) ?? [];
    list.push(listener);
    this.listeners.set(type, list);
  }

  removeEventListener(type: string, listener: () => void): void {
    const list = this.listeners.get(type) ?? [];
    this.listeners.set(
      type,
      list.filter((item) => item !== listener),
    );
  }

  removeAttribute(name: string): void {
    if (name === 'src') this.src = '';
  }

  play(): Promise<void> {
    this.playCalls += 1;
    return Promise.resolve();
  }

  pause(): void {
    this.pauseCalls += 1;
  }

  load(): void {
    this.loadCalls += 1;
  }

  emit(type: string): void {
    for (const listener of this.listeners.get(type) ?? []) listener();
  }
}

const BASMALLA_URL = buildBasmallaUrl();

function testMaps(): {
  ayahPageMap: Map<string, number>;
  pageFirstAyah: Map<number, AyahRef>;
} {
  const ayahPageMap = new Map<string, number>([
    ['1:1', 1],
    ['1:2', 1],
    ['1:3', 2],
    ['1:4', 2],
    ['1:5', 2],
    ['1:6', 2],
    ['1:7', 2],
    ['2:1', 3],
    ['2:2', 3],
    ['2:3', 3],
    ['2:4', 3],
    ['2:10', 5],
    ['2:11', 5],
  ]);
  const pageFirstAyah = new Map<number, AyahRef>([
    [1, { sura: 1, ayah: 1 }],
    [2, { sura: 1, ayah: 3 }],
    [3, { sura: 2, ayah: 1 }],
    [5, { sura: 2, ayah: 10 }],
  ]);
  return { ayahPageMap, pageFirstAyah };
}

function renderRecitation(currentPage: number, audio: FakeAudio) {
  const { ayahPageMap, pageFirstAyah } = testMaps();
  const onAyahPage = vi.fn();
  const onAyahChange = vi.fn();
  const hook = renderHook(
    ({ page }: { page: number }) =>
      useRecitation({
        ayahPageMap,
        pageFirstAyah,
        currentPage: page,
        onAyahPage,
        onAyahChange,
        audioFactory: () => audio as unknown as HTMLAudioElement,
      }),
    { initialProps: { page: currentPage } },
  );
  return { ...hook, onAyahPage, onAyahChange };
}

describe('useRecitation — sync with page flips', () => {
  beforeEach(() => {
    // القارئ المختار يُحفظ في localStorage فيتسرب بين الاختبارات.
    window.localStorage.clear();
  });

  it('does not autoplay on mount', () => {
    const audio = new FakeAudio();
    const { result } = renderRecitation(1, audio);
    expect(result.current.status).toBe('idle');
    expect(audio.playCalls).toBe(0);
    expect(audio.src).toBe('');
  });

  it('plays the basmalla then ayah 1, and advances ayah by ayah', () => {
    const audio = new FakeAudio();
    const { result } = renderRecitation(1, audio);
    act(() => result.current.play());
    expect(result.current.currentAyah).toEqual({ sura: 1, ayah: 1 });
    expect(audio.src).toBe(BASMALLA_URL);
    act(() => audio.emit('playing'));
    expect(result.current.status).toBe('playing');
    // انتهاء البسملة → الآية نفسها.
    act(() => audio.emit('ended'));
    expect(audio.src).toBe(buildAyahAudioUrl(DEFAULT_RECITER, 1, 1));
    // انتهاء الآية → التالية.
    act(() => audio.emit('ended'));
    expect(result.current.currentAyah).toEqual({ sura: 1, ayah: 2 });
    expect(audio.src).toBe(buildAyahAudioUrl(DEFAULT_RECITER, 1, 2));
  });

  it('restarts recitation at the new page on flip while playing', () => {
    const audio = new FakeAudio();
    const { result, rerender, onAyahPage } = renderRecitation(1, audio);
    act(() => result.current.play());
    act(() => audio.emit('playing'));
    expect(result.current.status).toBe('playing');
    const syncCalls = onAyahPage.mock.calls.length;
    // تقليب إلى الصفحة 3 (أولها 2:1) أثناء التشغيل.
    act(() => rerender({ page: 3 }));
    expect(result.current.currentAyah).toEqual({ sura: 2, ayah: 1 });
    expect(audio.src).toBe(BASMALLA_URL);
    expect(audio.pauseCalls).toBe(0);
    // إعادة التشغيل بعد التقليب لا تعيد مزامنة الصفحة (وإلا ارتدّ
    // القارئ إلى صفحة الآية بدل البقاء على الصفحة المقلوبة إليها).
    expect(onAyahPage.mock.calls.length).toBe(syncCalls);
  });

  it('rapid successive flips land on the latest page only, with no stale advance', () => {
    const audio = new FakeAudio();
    const { result, rerender } = renderRecitation(1, audio);
    act(() => result.current.play());
    act(() => audio.emit('playing'));
    act(() => rerender({ page: 3 }));
    act(() => rerender({ page: 5 }));
    expect(result.current.currentAyah).toEqual({ sura: 2, ayah: 10 });
    expect(audio.src).toBe(buildAyahAudioUrl(DEFAULT_RECITER, 2, 10));
    // حدث ended قديم لا يقدّم إلا من الآية الجارية (2:10 → 2:11).
    act(() => audio.emit('ended'));
    expect(result.current.currentAyah).toEqual({ sura: 2, ayah: 11 });
  });

  it('a flip after failure retries the new page once', () => {
    vi.useFakeTimers();
    try {
      const audio = new FakeAudio();
      const { result, rerender } = renderRecitation(1, audio);
      act(() => result.current.play());
      act(() => audio.emit('playing'));
      // الخطأ الأول يصيب البسملة فينتقل للآية دون إنقاص الميزانية،
      // ثم 5 أخطاء تستنفدها → failed.
      for (let i = 0; i < 6; i++) act(() => audio.emit('error'));
      expect(result.current.status).toBe('failed');
      act(() => {
        void vi.advanceTimersByTime(1000);
      });
      const playCalls = audio.playCalls;
      // تقليب إلى الصفحة 3 (أولها 2:1) يعيد المحاولة مرة واحدة.
      act(() => rerender({ page: 3 }));
      expect(result.current.currentAyah).toEqual({ sura: 2, ayah: 1 });
      expect(audio.src).toBe(BASMALLA_URL);
      expect(audio.playCalls).toBeGreaterThan(playCalls);
    } finally {
      vi.useRealTimers();
    }
  });

  it('stays silent on flip while paused or idle', () => {
    const audio = new FakeAudio();
    const { result, rerender } = renderRecitation(1, audio);
    act(() => result.current.play());
    act(() => result.current.pause());
    expect(result.current.status).toBe('paused');
    const playCalls = audio.playCalls;
    act(() => rerender({ page: 3 }));
    expect(audio.playCalls).toBe(playCalls);
    expect(result.current.status).toBe('paused');
  });

  it('resuming after a flip while paused restarts from the new page', () => {
    const audio = new FakeAudio();
    const { result, rerender } = renderRecitation(1, audio);
    act(() => result.current.play());
    act(() => result.current.pause());
    act(() => rerender({ page: 3 }));
    act(() => result.current.togglePlay());
    expect(result.current.currentAyah).toEqual({ sura: 2, ayah: 1 });
    expect(audio.src).toBe(BASMALLA_URL);
  });

  it('changing the reciter while playing restarts the same ayah with the new reciter', () => {
    const audio = new FakeAudio();
    const { result } = renderRecitation(1, audio);
    act(() => result.current.play());
    act(() => audio.emit('playing'));
    act(() => audio.emit('ended'));
    expect(result.current.currentAyah).toEqual({ sura: 1, ayah: 1 });
    const playCalls = audio.playCalls;
    act(() => result.current.setReciterId('afasy'));
    expect(result.current.reciter.id).toBe('afasy');
    expect(audio.playCalls).toBeGreaterThan(playCalls);
    // الآية 1 تُعاد من البسملة بالقارئ الجديد، ثم الآية نفسها.
    expect(audio.src).toBe(BASMALLA_URL);
    act(() => audio.emit('ended'));
    expect(audio.src).toBe(buildAyahAudioUrl(findReciter('afasy'), 1, 1));
  });

  it('changing the reciter while paused stays silent', () => {
    const audio = new FakeAudio();
    const { result } = renderRecitation(1, audio);
    act(() => result.current.play());
    act(() => result.current.pause());
    const playCalls = audio.playCalls;
    act(() => result.current.setReciterId('afasy'));
    expect(result.current.reciter.id).toBe('afasy');
    expect(audio.playCalls).toBe(playCalls);
    expect(result.current.status).toBe('paused');
  });

  it('does not restart when the ayah advances within the same spread', () => {
    const audio = new FakeAudio();
    const { result } = renderRecitation(1, audio);
    act(() => result.current.play());
    act(() => audio.emit('playing'));
    act(() => audio.emit('ended'));
    act(() => audio.emit('ended'));
    // 1:2 على نفس الصفحة 1 — لا إعادة تشغيل من أول الصفحة.
    expect(result.current.currentAyah).toEqual({ sura: 1, ayah: 2 });
    expect(audio.src).toBe(buildAyahAudioUrl(DEFAULT_RECITER, 1, 2));
  });

  it('unmount pauses and unloads the audio source', () => {
    const audio = new FakeAudio();
    const { result, unmount } = renderRecitation(1, audio);
    act(() => result.current.play());
    expect(audio.src).not.toBe('');
    unmount();
    expect(audio.pauseCalls).toBeGreaterThan(0);
    expect(audio.src).toBe('');
  });
});
