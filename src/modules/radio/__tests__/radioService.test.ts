import { describe, expect, it, vi } from 'vitest';
import { CAIRO_STATION } from '../constants/radioConstants';
import {
  RadioListError,
  fallbackStations,
  fetchRadioStations,
  mergeStations,
} from '../services/radioService';
import type { RadioStation } from '../types/radio.types';

const livePayload = {
  radios: [
    { id: 1, name: 'إبراهيم الأخضر', url: 'https://backup.qurango.net/radio/ibrahim_alakdar' },
    { id: 2, name: 'أحمد العجمي', url: 'https://backup.qurango.net/radio/ahmad_alajmy' },
  ],
};

function mockFetch(response: Partial<Response> & { jsonData?: unknown }): typeof fetch {
  return vi.fn().mockResolvedValue({
    ok: response.ok ?? true,
    status: response.status ?? 200,
    json: () => Promise.resolve(response.jsonData),
  });
}

describe('mergeStations — Cairo first', () => {
  it('puts the Cairo station first and de-duplicates by URL', () => {
    const live: RadioStation[] = [
      { id: '1', name: 'A', url: 'https://example.com/a' },
      { id: 'cairo-copy', name: 'Cairo copy', url: CAIRO_STATION.url },
    ];
    const merged = mergeStations(live);
    expect(merged[0]).toEqual(CAIRO_STATION);
    expect(merged).toHaveLength(2);
    expect(merged[1]?.url).toBe('https://example.com/a');
  });
});

describe('fetchRadioStations', () => {
  it('returns Cairo first, then the validated live list', async () => {
    const stations = await fetchRadioStations(mockFetch({ jsonData: livePayload }));
    expect(stations[0]).toEqual(CAIRO_STATION);
    expect(stations).toHaveLength(3);
    expect(stations[1]?.name).toBe('إبراهيم الأخضر');
  });

  it('throws RadioListError on HTTP failure (caller shows a message, not silence)', async () => {
    const fetcher = mockFetch({ ok: false, status: 503 });
    await expect(fetchRadioStations(fetcher)).rejects.toBeInstanceOf(RadioListError);
  });

  it('throws RadioListError on a network failure', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('down')) as unknown as typeof fetch;
    await expect(fetchRadioStations(fetcher)).rejects.toBeInstanceOf(RadioListError);
  });

  it('throws RadioListError on an invalid payload (Zod, never a blind cast)', async () => {
    const fetcher = mockFetch({ jsonData: { radios: [{ id: 1, name: 'x' }] } });
    await expect(fetchRadioStations(fetcher)).rejects.toBeInstanceOf(RadioListError);
  });
});

describe('fallbackStations', () => {
  it('is the live snapshot with Cairo first', () => {
    const stations = fallbackStations();
    expect(stations[0]).toEqual(CAIRO_STATION);
    expect(stations.length).toBeGreaterThan(100);
  });
});
