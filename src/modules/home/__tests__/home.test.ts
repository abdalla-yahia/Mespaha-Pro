/** اختبارات الأحاديث والساعة: التحليل، العدد، وتنسيق الساعة. */
import { describe, expect, it } from 'vitest';
import { HADITHS } from '../data/hadiths';
import { formatCairoDate, formatClock, formatClock24 } from '../utils/clock';
import { parseHadith, pickRandomHadith } from '../utils/hadith';

describe('hadiths data', () => {
  it('منقولة كلها: 200 حديث من data.js القديمة', () => {
    expect(HADITHS).toHaveLength(200);
  });
  it('كل حديث يُحلل إلى رقم ونص وراوٍ', () => {
    for (const raw of HADITHS) {
      const parsed = parseHadith(raw);
      expect(parsed).not.toBeNull();
      expect(parsed?.number).toBeGreaterThan(0);
      expect(parsed?.text.length).toBeGreaterThan(0);
      expect(parsed?.narrator.startsWith('رواه')).toBe(true);
    }
  });
});

describe('parseHadith', () => {
  it('يحلل الحديث الأول: رقم 1، نص كامل، راوٍ "رواه البخاري ومسلم"', () => {
    const parsed = parseHadith(HADITHS[0] ?? '');
    expect(parsed?.number).toBe(1);
    expect(parsed?.text.startsWith('عن عمر بن الخطاب')).toBe(true);
    expect(parsed?.text).toContain('إنما الأعمال بالنيات');
    expect(parsed?.narrator).toBe('رواه البخاري ومسلم');
  });
  it('سلسلة فارغة ← null بدل قيمة فاسدة', () => {
    expect(parseHadith('   ')).toBeNull();
  });
  it('بلا "رواه" ← راوٍ فارغ ونص كامل', () => {
    const parsed = parseHadith('5- حديث بلا راوٍ');
    expect(parsed?.narrator).toBe('');
    expect(parsed?.text).toBe('حديث بلا راوٍ');
  });
});

describe('pickRandomHadith', () => {
  it('يعيد حديثًا صالحًا مختلفًا عن المستبعد', () => {
    const { hadith, index } = pickRandomHadith(0);
    expect(index).not.toBe(0);
    expect(hadith.number).toBeGreaterThan(0);
  });
});

describe('formatClock — بتوقيت القاهرة Africa/Cairo', () => {
  it('11:47 صباحًا ← 11:47 AM', () => {
    const parts = formatClock(new Date('2026-12-08T11:47:00+02:00'));
    expect(parts).toEqual({ hour12: '11', minute: '47', second: '00', period: 'AM' });
  });
  it('منتصف الليل 00:05 ← 12:05 AM، و13:05 ← 01:05 PM', () => {
    expect(formatClock(new Date('2026-12-08T00:05:09+02:00')).period).toBe('AM');
    expect(formatClock(new Date('2026-12-08T00:05:09+02:00')).hour12).toBe('12');
    expect(formatClock(new Date('2026-12-08T13:05:09+02:00'))).toEqual({
      hour12: '01',
      minute: '05',
      second: '09',
      period: 'PM',
    });
  });
});

describe('formatClock24 — صيغة بطاقة الساعة في الموك-أب', () => {
  it('13:42:08 ← 13:42:08 بلا AM/PM', () => {
    expect(formatClock24(new Date('2026-12-10T13:42:08+02:00'))).toEqual({
      hour24: '13',
      minute: '42',
      second: '08',
    });
  });
  it('منتصف الليل 00:05:09 ← 00:05:09 (لا 24)', () => {
    expect(formatClock24(new Date('2026-12-08T00:05:09+02:00'))).toEqual({
      hour24: '00',
      minute: '05',
      second: '09',
    });
  });
});

describe('formatCairoDate — التاريخ الميلادي تحت الساعة', () => {
  it('30 ديسمبر 2025 بالأرقام اللاتينية', () => {
    const text = formatCairoDate(new Date('2025-12-30T13:42:08+02:00'), 'ar');
    expect(text).toContain('30');
    expect(text).toContain('ديسمبر');
    expect(text).toContain('2025');
  });
  it('الإنجليزية: December 30, 2025', () => {
    const text = formatCairoDate(new Date('2025-12-30T13:42:08+02:00'), 'en');
    expect(text).toContain('December');
    expect(text).toContain('2025');
  });
});
