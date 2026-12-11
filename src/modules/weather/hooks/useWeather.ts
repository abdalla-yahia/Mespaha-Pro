/** خطاف الطقس الحالي عبر TanStack Query. */
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import {
  WEATHER_GC_TIME_MS,
  WEATHER_LATITUDE,
  WEATHER_LONGITUDE,
  WEATHER_RETRY_COUNT,
  WEATHER_STALE_TIME_MS,
} from '../constants/weather.constants';
import { fetchWeather } from '../services/weather.service';
import type { WeatherRequestState } from '../types/weather.types';

export function useWeather(): WeatherRequestState {
  const query = useQuery({
    queryKey: queryKeys.weather.current({
      latitude: WEATHER_LATITUDE,
      longitude: WEATHER_LONGITUDE,
    }),
    queryFn: () => fetchWeather(),
    staleTime: WEATHER_STALE_TIME_MS,
    gcTime: WEATHER_GC_TIME_MS,
    retry: WEATHER_RETRY_COUNT,
  });
  if (query.status === 'pending') return { status: 'loading' };
  if (query.status === 'error') return { status: 'error' };
  return { status: 'success', weather: query.data };
}
