import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useMoshafReader } from '../hooks/useMoshafReader';

function mockMatchMedia(matches = false) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('1024') ? matches : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
}

function wrapper(initialEntries: string[]) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>;
  };
}

describe('useMoshafReader', () => {
  beforeEach(() => {
    mockMatchMedia(false);
    window.localStorage.clear();
  });

  it('starts on page 1 and becomes ready after the probe', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
      wrapper: wrapper(['/moshaf']),
    });
    expect(result.current.state.status).toBe('probing');
    await waitFor(() => expect(result.current.state).toEqual({ status: 'ready', page: 1 }));
    expect(result.current.page).toBe(1);
  });

  it('starts from the ?page= URL param when present', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
      wrapper: wrapper(['/moshaf?page=120']),
    });
    await waitFor(() => expect(result.current.page).toBe(120));
  });

  it('navigates forward and back and persists the page', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
      wrapper: wrapper(['/moshaf?page=10']),
    });
    await waitFor(() => expect(result.current.state.status).toBe('ready'));
    act(() => result.current.next());
    expect(result.current.page).toBe(11);
    expect(window.localStorage.getItem('moshaf_page')).toBe('11');
    act(() => result.current.prev());
    expect(result.current.page).toBe(10);
  });

  it('on wide screens next/prev turn the whole spread (1→3→5, prev disabled inside [1,2])', async () => {
    mockMatchMedia(true);
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
      wrapper: wrapper(['/moshaf']),
    });
    await waitFor(() => expect(result.current.state.status).toBe('ready'));
    expect(result.current.isWide).toBe(true);
    expect(result.current.spread).toEqual([1, 2]);
    expect(result.current.canPrev).toBe(false);
    expect(result.current.canNext).toBe(true);
    act(() => result.current.next());
    expect(result.current.page).toBe(3);
    expect(result.current.spread).toEqual([3, 4]);
    expect(result.current.canPrev).toBe(true);
    act(() => result.current.next());
    expect(result.current.page).toBe(5);
    act(() => result.current.prev());
    expect(result.current.page).toBe(3);
    act(() => result.current.prev());
    expect(result.current.page).toBe(1);
    expect(result.current.canPrev).toBe(false);
    act(() => result.current.goToPage(2));
    expect(result.current.spread).toEqual([1, 2]);
    expect(result.current.canPrev).toBe(false);
    act(() => result.current.prev());
    expect(result.current.page).toBe(2);
    act(() => result.current.goToPage(604));
    expect(result.current.canNext).toBe(false);
  });

  it('clamps at the ends: no page 0 and no page 605', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
      wrapper: wrapper(['/moshaf?page=604']),
    });
    await waitFor(() => expect(result.current.state.status).toBe('ready'));
    act(() => result.current.next());
    expect(result.current.page).toBe(604);
    act(() => result.current.goToPage(1));
    act(() => result.current.prev());
    expect(result.current.page).toBe(1);
    act(() => result.current.goToPage(999));
    expect(result.current.page).toBe(604);
    act(() => result.current.goToPage(0));
    expect(result.current.page).toBe(1);
  });

  it('jumps to a sura and to a juz', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
      wrapper: wrapper(['/moshaf']),
    });
    await waitFor(() => expect(result.current.state.status).toBe('ready'));
    act(() => result.current.goToSura(2));
    expect(result.current.page).toBe(2);
    act(() => result.current.goToJuz(30));
    expect(result.current.page).toBe(582);
    expect(result.current.currentJuz).toBe(30);
  });

  it('jumps to well-known suras and juz by their Madinah start pages', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
      wrapper: wrapper(['/moshaf']),
    });
    await waitFor(() => expect(result.current.state.status).toBe('ready'));
    act(() => result.current.goToSura(18));
    expect(result.current.page).toBe(293);
    expect(result.current.currentSura.id).toBe(18);
    act(() => result.current.goToSura(114));
    expect(result.current.page).toBe(604);
    act(() => result.current.goToJuz(1));
    expect(result.current.page).toBe(1);
    act(() => result.current.goToJuz(15));
    expect(result.current.page).toBe(282);
    expect(result.current.currentJuz).toBe(15);
  });

  describe('jumpToPage — validated jump', () => {
    it('navigates on a valid page, animates (flipKey), and persists it', async () => {
      const probeAssets = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
        wrapper: wrapper(['/moshaf']),
      });
      await waitFor(() => expect(result.current.state.status).toBe('ready'));
      const flipKeyBefore = result.current.flipKey;
      let accepted = false;
      act(() => {
        accepted = result.current.jumpToPage('300');
      });
      expect(accepted).toBe(true);
      expect(result.current.page).toBe(300);
      expect(result.current.jumpError).toBeNull();
      expect(result.current.flipKey).toBeGreaterThan(flipKeyBefore);
      expect(result.current.flipDirection).toBe('next');
      expect(window.localStorage.getItem('moshaf_page')).toBe('300');
    });

    it('accepts Arabic-Indic digits', async () => {
      const probeAssets = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
        wrapper: wrapper(['/moshaf']),
      });
      await waitFor(() => expect(result.current.state.status).toBe('ready'));
      act(() => {
        expect(result.current.jumpToPage('٣٠٠')).toBe(true);
      });
      expect(result.current.page).toBe(300);
    });

    it('rejects invalid input without moving, flipping, or persisting', async () => {
      const probeAssets = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
        wrapper: wrapper(['/moshaf?page=100']),
      });
      await waitFor(() => expect(result.current.state.status).toBe('ready'));
      const flipKeyBefore = result.current.flipKey;
      const cases: Array<[string, string]> = [
        ['', 'empty'],
        ['abc', 'not-a-number'],
        ['0', 'out-of-range'],
        ['605', 'out-of-range'],
        ['9999', 'out-of-range'],
      ];
      for (const [raw, error] of cases) {
        act(() => {
          expect(result.current.jumpToPage(raw)).toBe(false);
        });
        expect(result.current.jumpError).toBe(error);
        expect(result.current.page).toBe(100);
        expect(result.current.flipKey).toBe(flipKeyBefore);
        // لم يُكتب شيء في التخزين: الصفحة المحفوظة ما زالت غائبة كما كانت.
        expect(window.localStorage.getItem('moshaf_page')).toBeNull();
      }
    });

    it('a valid jump clears a previous error, and clearJumpError clears it too', async () => {
      const probeAssets = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
        wrapper: wrapper(['/moshaf']),
      });
      await waitFor(() => expect(result.current.state.status).toBe('ready'));
      act(() => {
        expect(result.current.jumpToPage('700')).toBe(false);
      });
      expect(result.current.jumpError).toBe('out-of-range');
      act(() => result.current.clearJumpError());
      expect(result.current.jumpError).toBeNull();
      act(() => {
        expect(result.current.jumpToPage('700')).toBe(false);
      });
      expect(result.current.jumpError).toBe('out-of-range');
      act(() => {
        expect(result.current.jumpToPage('200')).toBe(true);
      });
      expect(result.current.jumpError).toBeNull();
      expect(result.current.page).toBe(200);
    });

    it('jumping to the current page is a valid no-op (no extra flip)', async () => {
      const probeAssets = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
        wrapper: wrapper(['/moshaf?page=50']),
      });
      await waitFor(() => expect(result.current.state.status).toBe('ready'));
      const flipKeyBefore = result.current.flipKey;
      act(() => {
        expect(result.current.jumpToPage(50)).toBe(true);
      });
      expect(result.current.page).toBe(50);
      expect(result.current.flipKey).toBe(flipKeyBefore);
    });

    it('restores the jumped-to page on a fresh mount (localStorage)', async () => {
      const probeAssets = vi.fn().mockResolvedValue(undefined);
      const { result, unmount } = renderHook(() => useMoshafReader({ probeAssets }), {
        wrapper: wrapper(['/moshaf']),
      });
      await waitFor(() => expect(result.current.state.status).toBe('ready'));
      act(() => {
        result.current.jumpToPage(300);
      });
      unmount();
      const { result: second } = renderHook(() => useMoshafReader({ probeAssets }), {
        wrapper: wrapper(['/moshaf']),
      });
      expect(second.current.page).toBe(300);
    });
  });

  describe('bounds — no phantom flip at the first/last page', () => {
    it('prev() at page 1 and next() at page 604 are no-ops (no flipKey, no sound)', async () => {
      const probeAssets = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
        wrapper: wrapper(['/moshaf']),
      });
      await waitFor(() => expect(result.current.state.status).toBe('ready'));
      expect(result.current.canPrev).toBe(false);
      expect(result.current.canNext).toBe(true);
      const flipKeyBefore = result.current.flipKey;
      act(() => result.current.prev());
      expect(result.current.page).toBe(1);
      expect(result.current.flipKey).toBe(flipKeyBefore);
      act(() => result.current.goToPage(604));
      expect(result.current.canNext).toBe(false);
      expect(result.current.canPrev).toBe(true);
      const flipKeyAtEnd = result.current.flipKey;
      act(() => result.current.next());
      expect(result.current.page).toBe(604);
      expect(result.current.flipKey).toBe(flipKeyAtEnd);
    });

    it('wide screens disable prev inside [1,2] and next inside [603,604]', async () => {
      mockMatchMedia(true);
      const probeAssets = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
        wrapper: wrapper(['/moshaf?page=603']),
      });
      await waitFor(() => expect(result.current.state.status).toBe('ready'));
      expect(result.current.spread).toEqual([603, 604]);
      expect(result.current.canNext).toBe(false);
      expect(result.current.canPrev).toBe(true);
      act(() => result.current.next());
      expect(result.current.page).toBe(603);
      act(() => result.current.goToPage(2));
      expect(result.current.spread).toEqual([1, 2]);
      expect(result.current.canPrev).toBe(false);
      act(() => result.current.prev());
      expect(result.current.page).toBe(2);
    });
  });


  it('keyboard: ArrowLeft advances (RTL), ArrowRight retreats', async () => {
    const probeAssets = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
      wrapper: wrapper(['/moshaf?page=100']),
    });
    await waitFor(() => expect(result.current.state.status).toBe('ready'));
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    });
    expect(result.current.page).toBe(101);
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    });
    expect(result.current.page).toBe(100);
  });

  it('reports assets-missing when the probe fails, and retries on demand', async () => {
    const probeAssets = vi
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValue(undefined);
    const { result } = renderHook(() => useMoshafReader({ probeAssets }), {
      wrapper: wrapper(['/moshaf']),
    });
    await waitFor(() => expect(result.current.state.status).toBe('assets-missing'));
    expect(result.current.state).toEqual({ status: 'assets-missing', detail: 'boom' });
    act(() => result.current.retryProbe());
    expect(probeAssets).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(result.current.state.status).toBe('ready'));
  });
});
