/**
 * تغيير القارئ أثناء التلاوة — السلوك المطلوب:
 * - التشغيل جارٍ → إعادة التشغيل على نفس الآية بالقارئ الجديد.
 * - متوقف (idle، لم يبدأ) → يبقى صامتًا، ويُحفظ القارئ الجديد فقط.
 *
 * منطق الصوت نفسه في `useRecitation` (ملف وكيل التقليب والصوت)؛ هذا
 * الملف يثبّت السلوك من جهة التحكم حتى لا ينكسر عند أي تعديل لاحق.
 * ويُثبّت أيضًا مزامنة التقليب مع التلاوة عبر اختبار تكامل في
 * `MoshafPage.test.tsx`: قفزة أثناء التشغيل تعيد التلاوة من أول آية
 * في الصفحة الجديدة.
 */
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useRecitation } from '../hooks/useRecitation';
import type { AyahRef } from '../types/moshaf.types';

/** عنصر صوت وهمي: play() متزامن ويطلق حدث playing فورًا. */
class FakeAudio {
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

function setup(currentPage = 50) {
  const audio = new FakeAudio();
  const onAyahPage = vi.fn();
  const onAyahChange = vi.fn();
  const ayahPageMap = new Map<string, number>([
    ['2:5', 50],
    ['2:1', 50],
  ]);
  const pageFirstAyah = new Map<number, AyahRef>([[50, { sura: 2, ayah: 1 }]]);
  const hook = renderHook(() =>
    useRecitation({
      ayahPageMap,
      pageFirstAyah,
      currentPage,
      onAyahPage,
      onAyahChange,
      audioFactory: () => audio as unknown as HTMLAudioElement,
    }),
  );
  return { audio, onAyahPage, onAyahChange, ...hook };
}

describe('useRecitation — setReciterId', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('while playing, restarts the SAME ayah with the new reciter (and stays on its page)', () => {
    const { audio, result, onAyahPage } = setup();
    act(() => result.current.playFromAyah({ sura: 2, ayah: 5 }));
    expect(result.current.status).toBe('playing');
    expect(result.current.currentAyah).toEqual({ sura: 2, ayah: 5 });
    expect(audio.src).toContain('alfirdwsiy2018_gmav_201807');
    expect(audio.src.endsWith('/002005.mp3')).toBe(true);
    expect(onAyahPage).toHaveBeenCalledWith(50);
    const playCallsBefore = audio.play.mock.calls.length;

    act(() => result.current.setReciterId('afasy'));

    expect(result.current.reciter.id).toBe('afasy');
    expect(result.current.currentAyah).toEqual({ sura: 2, ayah: 5 });
    expect(result.current.status).toBe('playing');
    expect(audio.src).toContain('mshari-al3afasi');
    expect(audio.src.endsWith('/002005.mp3')).toBe(true);
    expect(audio.play.mock.calls.length).toBeGreaterThan(playCallsBefore);
    expect(window.localStorage.getItem('moshaf_reciter')).toBe('afasy');
  });

  it('while paused, stays silent too: only the reciter changes', () => {
    const { audio, result } = setup();
    act(() => result.current.playFromAyah({ sura: 2, ayah: 5 }));
    expect(result.current.status).toBe('playing');
    act(() => result.current.pause());
    expect(result.current.status).toBe('paused');
    const playCallsBefore = audio.play.mock.calls.length;

    act(() => result.current.setReciterId('afasy'));

    expect(result.current.reciter.id).toBe('afasy');
    expect(result.current.status).toBe('paused');
    expect(result.current.currentAyah).toEqual({ sura: 2, ayah: 5 });
    expect(audio.play.mock.calls.length).toBe(playCallsBefore);
    expect(window.localStorage.getItem('moshaf_reciter')).toBe('afasy');
  });

  it('while idle, stays silent: only the reciter changes (and is persisted)', () => {
    const { audio, result } = setup();
    expect(result.current.status).toBe('idle');
    expect(result.current.currentAyah).toBeNull();

    act(() => result.current.setReciterId('muaiqly'));

    expect(result.current.reciter.id).toBe('muaiqly');
    expect(result.current.status).toBe('idle');
    expect(result.current.currentAyah).toBeNull();
    expect(audio.play).not.toHaveBeenCalled();
    expect(audio.src).toBe('');
    expect(window.localStorage.getItem('moshaf_reciter')).toBe('muaiqly');
  });

  it('resets the retry budget when the reciter changes by hand', () => {
    const { audio, result } = setup();
    act(() => result.current.playFromAyah({ sura: 2, ayah: 5 }));
    // خطآن متتاليان يستهلكان من الميزانية (5 → 3).
    act(() => audio.emit('error'));
    act(() => audio.emit('error'));
    expect(result.current.retriesLeft).toBe(3);

    act(() => result.current.setReciterId('ghamdi'));

    expect(result.current.retriesLeft).toBe(5);
  });
});
