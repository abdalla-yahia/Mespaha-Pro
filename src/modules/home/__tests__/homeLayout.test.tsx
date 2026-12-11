/**
 * اختبارات تخطيط الرئيسية (الموك-أب): ترتيب الأقسام، ترتيب بطاقات
 * المواقيت كما رسمه الموك-أب، صيغة 24 ساعة، شارة "التالي" الوحيدة،
 * وغياب H1. طلب المواقيت محاكى (بلا شبكة)؛ باقي الأقسام تعمل
 * بمنطقها الحقيقي.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HomePage } from '../pages/HomePage';
import { formatCairoDate } from '../utils/clock';
import type { PrayerDay } from '@/modules/prayer';
import { ToastProvider } from '@/shared/ui';

const mockDay = vi.hoisted<PrayerDay>(() => ({
  timings: [
    { key: 'fajr', hour24: 5, minute: 6, minutesSinceMidnight: 5 * 60 + 6 },
    { key: 'sunrise', hour24: 6, minute: 39, minutesSinceMidnight: 6 * 60 + 39 },
    { key: 'dhuhr', hour24: 11, minute: 47, minutesSinceMidnight: 11 * 60 + 47 },
    { key: 'asr', hour24: 14, minute: 37, minutesSinceMidnight: 14 * 60 + 37 },
    { key: 'maghrib', hour24: 16, minute: 55, minutesSinceMidnight: 16 * 60 + 55 },
    { key: 'isha', hour24: 18, minute: 18, minutesSinceMidnight: 18 * 60 + 18 },
  ],
  hijri: {
    weekdayAr: 'الثلاثاء',
    weekdayEn: 'Tuesday',
    day: '28',
    monthAr: 'جمادى الآخرة',
    monthEn: 'Jumada al-Akhirah',
    year: '1448',
  },
  gregorianDay: 30,
  gregorianMonth: 12,
  gregorianYear: 2025,
}));

vi.mock('@/modules/prayer/hooks/usePrayerTimes', () => ({
  usePrayerTimes: () => ({ status: 'success', day: mockDay }),
}));

function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: Number.POSITIVE_INFINITY, gcTime: 0 },
    },
  });
}

function renderHome() {
  // نفس ترتيب المزوّدين في main.tsx: SitesDrawer يستخدم useToast.
  return render(
    <ToastProvider>
      <QueryClientProvider client={createTestQueryClient()}>
        <HomePage />
      </QueryClientProvider>
    </ToastProvider>,
  );
}

/** true إن ظهر `after` بعد `before` في DOM. */
function isBefore(before: Element, after: Element): boolean {
  return Boolean(before.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING);
}

describe('HomePage layout (mockup)', () => {
  it('بلا H1 ولا سطر وصف — اسم الموقع في الترويسة فقط', () => {
    renderHome();
    expect(document.querySelector('h1')).toBeNull();
  });

  it('الصف العلوي RTL: الساعة ثم الهجري ثم الصلاة القادمة', () => {
    renderHome();
    const clock = screen.getByRole('region', { name: 'الساعة الآن بتوقيت القاهرة' });
    const hijri = screen.getByRole('region', { name: 'التاريخ الهجري' });
    const next = screen.getByRole('region', { name: 'الصلاة القادمة' });
    expect(isBefore(clock, hijri)).toBe(true);
    expect(isBefore(hijri, next)).toBe(true);
    // الهجري الحي من البيانات المحاكاة.
    expect(hijri).toHaveTextContent('28');
    expect(hijri).toHaveTextContent('1448');
    // العدّ التنازلي الحي بصيغة HH:MM:SS.
    expect(within(next).getByRole('timer')).toHaveTextContent(/^\d{2}:\d{2}:\d{2}$/);
  });

  it('الساعة 24 ساعة مع التاريخ الميلادي تحتها', () => {
    renderHome();
    const clock = screen.getByRole('region', { name: 'الساعة الآن بتوقيت القاهرة' });
    const timer = within(clock).getByRole('timer');
    expect(timer).toHaveTextContent(/^\d{2}:\d{2}:\d{2}$/);
    expect(timer.textContent).not.toMatch(/AM|PM/);
    // التاريخ حي — يُشتق من نفس اليوم لا من قيمة مكتوبة يدويًا.
    expect(clock).toHaveTextContent(formatCairoDate(new Date(), 'ar'));
  });

  it('المواقيت 6 بطاقات بترتيب الموك-أب وصيغة 24 ساعة', () => {
    renderHome();
    const section = screen.getByRole('region', { name: 'مواقيت الصلاة' });
    expect(
      within(section).getByRole('heading', { name: 'مواقيت الصلاة اليوم — القاهرة' }),
    ).toBeInTheDocument();
    const tiles = within(section).getAllByRole('listitem');
    expect(tiles).toHaveLength(6);
    const names = ['الفجر', 'المغرب', 'العصر', 'الظهر', 'الشروق', 'العشاء'];
    tiles.forEach((tile, index) => {
      expect(tile).toHaveTextContent(names[index] ?? '');
    });
    expect(tiles[0]).toHaveTextContent('05:06');
    expect(tiles[2]).toHaveTextContent('14:37');
    expect(tiles[3]).toHaveTextContent('11:47');
    expect(tiles[5]).toHaveTextContent('18:18');
    for (const tile of tiles) {
      expect(tile.textContent).not.toMatch(/AM|PM/);
    }
  });

  it('شارة "التالي" واحدة فقط على بطاقة الصلاة التالية', () => {
    renderHome();
    expect(screen.getAllByText('التالي')).toHaveLength(1);
  });

  it('صف الأعمدة RTL: التسبيح ثم الإذاعات ثم الحديث، والتلاوات تحته', () => {
    renderHome();
    const tasbih = screen.getByRole('region', { name: 'عدّاد الذكر' });
    const radio = screen.getByRole('region', { name: 'الإذاعات' });
    const hadith = screen.getByRole('region', { name: 'حديث شريف' });
    const audio = screen.getByRole('region', { name: 'تلاوات نادرة' });
    expect(isBefore(tasbih, radio)).toBe(true);
    expect(isBefore(radio, hadith)).toBe(true);
    expect(isBefore(hadith, audio)).toBe(true);
  });
});
