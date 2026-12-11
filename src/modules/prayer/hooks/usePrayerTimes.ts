/**
 * خطاف مواقيت اليوم عبر TanStack Query — حالة الطلب union مميزة،
 * والبيانات تعيش في كاش الاستعلام فقط (قاعدة 03 §2، 07 §2).
 */
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import {
  PRAYER_CITY,
  PRAYER_COUNTRY,
  PRAYER_GC_TIME_MS,
  PRAYER_REFETCH_INTERVAL_MS,
  PRAYER_RETRY_COUNT,
  PRAYER_STALE_TIME_MS,
} from '../constants/prayer.constants';
import { cairoDateParts, fetchTodayPrayer } from '../services/prayer.service';
import type { PrayerRequestState } from '../types/prayer.types';

export function usePrayerTimes(): PrayerRequestState {
  const now = new Date();
  // السنة/الشهر بتوقيت القاهرة لا بتوقيت الجهاز — حتى لا يطلب الخطاف
  // شهرًا والخدمة شهرًا آخر عند حدود الشهر في منطقة زمنية مختلفة.
  const today = cairoDateParts(now);
  const query = useQuery({
    queryKey: queryKeys.prayer.calendarByCity({
      city: PRAYER_CITY,
      country: PRAYER_COUNTRY,
      year: today.year,
      month: today.month,
    }),
    queryFn: () => fetchTodayPrayer(),
    staleTime: PRAYER_STALE_TIME_MS,
    gcTime: PRAYER_GC_TIME_MS,
    refetchInterval: PRAYER_REFETCH_INTERVAL_MS,
    retry: PRAYER_RETRY_COUNT,
  });
  if (query.status === 'pending') return { status: 'loading' };
  if (query.status === 'error') return { status: 'error', retry: () => void query.refetch() };
  return { status: 'success', day: query.data };
}
