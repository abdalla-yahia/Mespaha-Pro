import { describe, expect, it } from 'vitest';
import {
  clampPage,
  formatPageFile,
  juzForPage,
  keyboardAction,
  nextPage,
  nextSpreadPage,
  pageForJuz,
  pageForSura,
  parsePageJump,
  prevPage,
  prevSpreadPage,
  spreadPages,
  suraForPage,
  toLatinDigits,
} from '../utils/pageNavigation';
import { JUZ_INDEX } from '../data/juz';
import { SURA_INDEX } from '../data/suras';

describe('clampPage — bounds 1..604', () => {
  it('keeps in-range pages', () => {
    expect(clampPage(1)).toBe(1);
    expect(clampPage(300)).toBe(300);
    expect(clampPage(604)).toBe(604);
  });

  it('clamps out-of-range pages and non-numbers', () => {
    expect(clampPage(0)).toBe(1);
    expect(clampPage(-40)).toBe(1);
    expect(clampPage(605)).toBe(604);
    expect(clampPage(9999)).toBe(604);
    expect(clampPage(Number.NaN)).toBe(1);
    expect(clampPage(1.9)).toBe(1);
  });
});

describe('nextPage / prevPage — end bounds', () => {
  it('advances and retreats by one', () => {
    expect(nextPage(1)).toBe(2);
    expect(nextPage(603)).toBe(604);
    expect(prevPage(604)).toBe(603);
    expect(prevPage(2)).toBe(1);
  });

  it('returns null at the ends (buttons disable there)', () => {
    expect(nextPage(604)).toBeNull();
    expect(prevPage(1)).toBeNull();
  });
});

describe('formatPageFile — Hafs2 naming', () => {
  it('zero-pads to 4 digits', () => {
    expect(formatPageFile(1)).toBe('0001.jpg');
    expect(formatPageFile(42)).toBe('0042.jpg');
    expect(formatPageFile(604)).toBe('0604.jpg');
  });

  it('clamps before formatting', () => {
    expect(formatPageFile(0)).toBe('0001.jpg');
    expect(formatPageFile(605)).toBe('0604.jpg');
  });
});

describe('suraForPage / pageForSura', () => {
  it('maps the first pages', () => {
    expect(suraForPage(1).id).toBe(1);
    expect(suraForPage(2).id).toBe(2);
    expect(suraForPage(50).id).toBe(3);
    expect(suraForPage(77).id).toBe(4);
  });

  it('maps the last page to An-Nas (112–114 all start on 604)', () => {
    expect(suraForPage(603).id).toBe(111);
    expect(suraForPage(604).id).toBe(114);
  });

  it('maps sura ids to start pages', () => {
    expect(pageForSura(1)).toBe(1);
    expect(pageForSura(2)).toBe(2);
    expect(pageForSura(3)).toBe(50);
    expect(pageForSura(114)).toBe(604);
  });

  it('clamps sura ids', () => {
    expect(pageForSura(0)).toBe(1);
    expect(pageForSura(200)).toBe(604);
  });
});

describe('juzForPage / pageForJuz', () => {
  it('maps pages to juz', () => {
    expect(juzForPage(1)).toBe(1);
    expect(juzForPage(21)).toBe(1);
    expect(juzForPage(22)).toBe(2);
    expect(juzForPage(201)).toBe(11);
    expect(juzForPage(202)).toBe(11);
    expect(juzForPage(582)).toBe(30);
    expect(juzForPage(604)).toBe(30);
  });

  it('maps juz numbers to start pages (standard boundaries)', () => {
    expect(pageForJuz(1)).toBe(1);
    expect(pageForJuz(11)).toBe(201);
    expect(pageForJuz(30)).toBe(582);
  });
});

describe('spreadPages — single vs double', () => {
  it('shows one page on narrow screens', () => {
    expect(spreadPages(1, false)).toEqual([1]);
    expect(spreadPages(604, false)).toEqual([604]);
  });

  it('shows odd+even pairs on wide screens (RTL: odd on the right)', () => {
    expect(spreadPages(1, true)).toEqual([1, 2]);
    expect(spreadPages(2, true)).toEqual([1, 2]);
    expect(spreadPages(3, true)).toEqual([3, 4]);
    expect(spreadPages(603, true)).toEqual([603, 604]);
    expect(spreadPages(604, true)).toEqual([603, 604]);
  });
});

describe('nextSpreadPage / prevSpreadPage — one visible turn per click', () => {
  it('steps one page on narrow screens (spread of one)', () => {
    expect(nextSpreadPage(1, false)).toBe(2);
    expect(nextSpreadPage(604, false)).toBeNull();
    expect(prevSpreadPage(2, false)).toBe(1);
    expect(prevSpreadPage(1, false)).toBeNull();
  });

  it('turns the whole spread on wide screens (1→3→5, never 1→2)', () => {
    expect(nextSpreadPage(1, true)).toBe(3);
    expect(nextSpreadPage(2, true)).toBe(3);
    expect(nextSpreadPage(3, true)).toBe(5);
    expect(nextSpreadPage(601, true)).toBe(603);
    expect(prevSpreadPage(3, true)).toBe(1);
    expect(prevSpreadPage(4, true)).toBe(1);
    expect(prevSpreadPage(604, true)).toBe(601);
  });

  it('returns null at the spread ends', () => {
    expect(nextSpreadPage(603, true)).toBeNull();
    expect(nextSpreadPage(604, true)).toBeNull();
    expect(prevSpreadPage(1, true)).toBeNull();
    expect(prevSpreadPage(2, true)).toBeNull();
  });
});

describe('parsePageJump — validated jump, never a silent clamp', () => {
  it('accepts in-range pages as numbers or numeric strings', () => {
    expect(parsePageJump(1)).toEqual({ valid: true, page: 1 });
    expect(parsePageJump(604)).toEqual({ valid: true, page: 604 });
    expect(parsePageJump('300')).toEqual({ valid: true, page: 300 });
    expect(parsePageJump('  42  ')).toEqual({ valid: true, page: 42 });
  });

  it('accepts Arabic-Indic digits (٣٠٠ ← 300)', () => {
    expect(parsePageJump('٣٠٠')).toEqual({ valid: true, page: 300 });
    expect(parsePageJump('٦٠٤')).toEqual({ valid: true, page: 604 });
    expect(toLatinDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
    expect(toLatinDigits('۰۱۲۳۴۵۶۷۸۹')).toBe('0123456789');
  });

  it('floors fractions instead of rejecting them (12.5 ← 12)', () => {
    expect(parsePageJump('12.5')).toEqual({ valid: true, page: 12 });
    expect(parsePageJump(603.9)).toEqual({ valid: true, page: 603 });
  });

  it('rejects empty input', () => {
    expect(parsePageJump('')).toEqual({ valid: false, error: 'empty' });
    expect(parsePageJump('   ')).toEqual({ valid: false, error: 'empty' });
  });

  it('rejects non-numbers', () => {
    expect(parsePageJump('abc')).toEqual({ valid: false, error: 'not-a-number' });
    expect(parsePageJump('12a')).toEqual({ valid: false, error: 'not-a-number' });
    expect(parsePageJump(Number.NaN)).toEqual({ valid: false, error: 'not-a-number' });
  });

  it('rejects out-of-range numbers (no silent clamp to 1 or 604)', () => {
    expect(parsePageJump(0)).toEqual({ valid: false, error: 'out-of-range' });
    expect(parsePageJump(-5)).toEqual({ valid: false, error: 'out-of-range' });
    expect(parsePageJump(605)).toEqual({ valid: false, error: 'out-of-range' });
    expect(parsePageJump('9999')).toEqual({ valid: false, error: 'out-of-range' });
  });
});

describe('data integrity — sura/juz start pages (verified against Quran-hafs.json)', () => {
  it('has 114 suras, ids 1..114 in order, start pages non-decreasing from 1 to 604', () => {
    expect(SURA_INDEX).toHaveLength(114);
    expect(SURA_INDEX.map((sura) => sura.id)).toEqual(
      Array.from({ length: 114 }, (_, i) => i + 1),
    );
    expect(SURA_INDEX[0]?.startPage).toBe(1);
    expect(SURA_INDEX[113]?.startPage).toBe(604);
    for (let i = 1; i < SURA_INDEX.length; i += 1) {
      expect(SURA_INDEX[i]?.startPage).toBeGreaterThanOrEqual(
        SURA_INDEX[i - 1]?.startPage as number,
      );
    }
  });

  it('sums to 6236 ayahs (the full Mushaf)', () => {
    expect(SURA_INDEX.reduce((total, sura) => total + sura.ayahCount, 0)).toBe(6236);
  });

  it('maps well-known suras to their Madinah start pages', () => {
    expect(pageForSura(18)).toBe(293); // الكهف
    expect(pageForSura(19)).toBe(305); // مريم
    expect(pageForSura(36)).toBe(440); // يس
    expect(pageForSura(55)).toBe(531); // الرحمن
    expect(pageForSura(67)).toBe(562); // الملك
    expect(pageForSura(112)).toBe(604); // الإخلاص
  });

  it('has 30 juz, start pages strictly increasing from 1 to 582', () => {
    expect(JUZ_INDEX).toHaveLength(30);
    expect(JUZ_INDEX.map((juz) => juz.number)).toEqual(
      Array.from({ length: 30 }, (_, i) => i + 1),
    );
    expect(JUZ_INDEX[0]?.startPage).toBe(1);
    expect(JUZ_INDEX[29]?.startPage).toBe(582);
    for (let i = 1; i < JUZ_INDEX.length; i += 1) {
      expect(JUZ_INDEX[i]?.startPage).toBeGreaterThan(JUZ_INDEX[i - 1]?.startPage as number);
    }
  });

  it('maps well-known juz to their standard start pages (incl. the juz-11 9:93 → 201 case)', () => {
    expect(pageForJuz(3)).toBe(42);
    expect(pageForJuz(11)).toBe(201);
    expect(pageForJuz(15)).toBe(282);
    expect(pageForJuz(17)).toBe(322);
    expect(pageForJuz(21)).toBe(402);
    expect(pageForJuz(28)).toBe(542);
    expect(pageForJuz(29)).toBe(562);
  });
});

describe('keyboardAction — RTL reading direction', () => {
  it('maps ArrowLeft to next and ArrowRight to prev', () => {
    expect(keyboardAction('ArrowLeft')).toBe('next');
    expect(keyboardAction('ArrowRight')).toBe('prev');
  });

  it('maps Home/End/Space/Escape', () => {
    expect(keyboardAction('Home')).toBe('first');
    expect(keyboardAction('End')).toBe('last');
    expect(keyboardAction(' ')).toBe('toggle-play');
    expect(keyboardAction('Escape')).toBe('close-search');
  });

  it('ignores other keys', () => {
    expect(keyboardAction('a')).toBeNull();
    expect(keyboardAction('Enter')).toBeNull();
  });
});
