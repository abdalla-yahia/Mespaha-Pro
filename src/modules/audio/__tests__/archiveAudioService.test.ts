import { describe, expect, it } from 'vitest';
import { ABDELBASET_NUMBERS, TABLAWY_FILES } from '../data/archiveAudio';
import {
  buildAbdelbasetUrl,
  buildMenshawyUrl,
  buildTablawyUrl,
  padMenshawyNumber,
  pickAbdelbasetTrack,
  pickMenshawyTrack,
  pickRandomTrack,
  pickTablawyTrack,
} from '../services/archiveAudioService';

/** Deterministic pseudo-random source for tests: cycles through values. */
function sequencedRandom(values: number[]): () => number {
  let i = 0;
  return () => {
    const value = values[i % values.length];
    i += 1;
    return value ?? 0;
  };
}

describe('archiveAudioService — URL building', () => {
  it('builds Abdelbaset URLs from the verified number list', () => {
    expect(buildAbdelbasetUrl(222)).toBe('https://archive.org/download/abdelbasit_486/222.mp3');
    expect(buildAbdelbasetUrl(764)).toBe('https://archive.org/download/abdelbasit_486/764.mp3');
  });

  it('builds Tablawy URLs from the verified filename list', () => {
    expect(buildTablawyUrl('001-1_up_by_muslem.mp3')).toBe(
      'https://archive.org/download/Mohamad_Mahmoud_Tablaoui_uP_bY_mUSLEm/001-1_up_by_muslem.mp3',
    );
  });

  it('pads Menshawy numbers to 3 digits', () => {
    expect(padMenshawyNumber(2)).toBe('002');
    expect(padMenshawyNumber(44)).toBe('044');
    expect(buildMenshawyUrl('Egypt', 2)).toBe(
      'https://ia600708.us.archive.org/10/items/Menshawy-1/Egypt/Egypt002.mp3',
    );
  });
});

describe('archiveAudioService — random picks come from the verified lists only', () => {
  it('Abdelbaset picks are always numbers from the list (no gaps hit)', () => {
    for (let i = 0; i < 200; i++) {
      const track = pickAbdelbasetTrack();
      expect(track.reciter).toBe('abdelbaset');
      expect(ABDELBASET_NUMBERS).toContain(Number(track.label));
      expect(track.url).toBe(buildAbdelbasetUrl(Number(track.label)));
    }
    expect(ABDELBASET_NUMBERS.length).toBe(268);
  });

  it('Tablawy picks are always filenames from the list', () => {
    for (let i = 0; i < 200; i++) {
      const track = pickTablawyTrack();
      expect(track.reciter).toBe('tablawy');
      expect(TABLAWY_FILES).toContain(track.label);
      expect(track.url).toBe(buildTablawyUrl(track.label));
    }
    expect(TABLAWY_FILES.length).toBe(860);
  });

  it('Menshawy never picks the two files that do not exist', () => {
    // Force Egypt (index 0 of 5 cities) and file 1 (excluded), then file 23.
    const track = pickMenshawyTrack(sequencedRandom([0, 0, 0.5]));
    expect(track.url).toBe(
      'https://ia600708.us.archive.org/10/items/Menshawy-1/Egypt/Egypt023.mp3',
    );
    for (let i = 0; i < 500; i++) {
      const t = pickMenshawyTrack();
      expect(t.url).not.toContain('Egypt001.mp3');
      expect(t.url).not.toContain('Variable062.mp3');
    }
  });

  it('pickRandomTrack keeps the requested reciter (no jump back to Menshawy)', () => {
    expect(pickRandomTrack('abdelbaset').reciter).toBe('abdelbaset');
    expect(pickRandomTrack('tablawy').reciter).toBe('tablawy');
    expect(pickRandomTrack('menshawy').reciter).toBe('menshawy');
  });
});
