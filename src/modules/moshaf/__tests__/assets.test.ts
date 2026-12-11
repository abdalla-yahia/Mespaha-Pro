import { describe, expect, it } from 'vitest';
import {
  buildBasmallaUrl,
  buildFlipSoundUrl,
  buildHafsIndexUrl,
  buildMoshafAssetUrl,
  buildPageImageUrl,
  buildTafseerUrl,
} from '../constants/assets';

const prodOptions = {
  isDev: false,
  chunkUrl: 'https://abdalla-yahia.github.io/Mespaha-Pro/assets/MoshafPage-abc123.js',
  baseSegment: 'moshaf',
} as const;

const vercelOptions = {
  isDev: false,
  chunkUrl: 'https://mespaha-pro.vercel.app/assets/index-xyz.js',
  baseSegment: 'moshaf',
} as const;

const devOptions = {
  isDev: true,
  origin: 'http://localhost:5173',
  baseSegment: 'moshaf',
} as const;

describe('buildMoshafAssetUrl — production (chunk-relative, router-proof)', () => {
  it('resolves under the GitHub Pages sub-path from the chunk URL', () => {
    expect(buildMoshafAssetUrl('pages/Hafs2/0001.jpg', prodOptions)).toBe(
      'https://abdalla-yahia.github.io/Mespaha-Pro/moshaf/pages/Hafs2/0001.jpg',
    );
  });

  it('resolves under the Vercel root from the chunk URL', () => {
    expect(buildMoshafAssetUrl('api/Quran-hafs.json', vercelOptions)).toBe(
      'https://mespaha-pro.vercel.app/moshaf/api/Quran-hafs.json',
    );
  });

  it('does not depend on the document route (no /moshaf/moshaf/ doubling)', () => {
    const url = buildMoshafAssetUrl('pages/Hafs2/0001.jpg', prodOptions);
    expect(url).not.toContain('/moshaf/moshaf/');
  });

  it('strips a leading slash from the relative path', () => {
    expect(buildMoshafAssetUrl('/api/tafseer.json', prodOptions)).toBe(
      'https://abdalla-yahia.github.io/Mespaha-Pro/moshaf/api/tafseer.json',
    );
  });
});

describe('buildMoshafAssetUrl — development', () => {
  it('serves from the dev server origin', () => {
    expect(buildMoshafAssetUrl('pages/Hafs2/0001.jpg', devOptions)).toBe(
      'http://localhost:5173/moshaf/pages/Hafs2/0001.jpg',
    );
  });
});

describe('final deployed paths', () => {
  it('page images: moshaf/pages/Hafs2/0001.jpg … 0604.jpg', () => {
    expect(buildPageImageUrl(1, prodOptions)).toBe(
      'https://abdalla-yahia.github.io/Mespaha-Pro/moshaf/pages/Hafs2/0001.jpg',
    );
    expect(buildPageImageUrl(604, prodOptions)).toBe(
      'https://abdalla-yahia.github.io/Mespaha-Pro/moshaf/pages/Hafs2/0604.jpg',
    );
  });

  it('JSONs and audio land under moshaf/api and moshaf/audio', () => {
    expect(buildHafsIndexUrl(prodOptions)).toBe(
      'https://abdalla-yahia.github.io/Mespaha-Pro/moshaf/api/Quran-hafs.json',
    );
    expect(buildTafseerUrl(prodOptions)).toBe(
      'https://abdalla-yahia.github.io/Mespaha-Pro/moshaf/api/tafseer.json',
    );
    expect(buildBasmallaUrl(prodOptions)).toBe(
      'https://abdalla-yahia.github.io/Mespaha-Pro/moshaf/audio/basmalla.mp3',
    );
    expect(buildFlipSoundUrl(prodOptions)).toBe(
      'https://abdalla-yahia.github.io/Mespaha-Pro/moshaf/audio/Page-Flip.wav',
    );
  });
});
