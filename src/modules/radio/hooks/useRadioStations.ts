import { useQuery } from '@tanstack/react-query';
import { fallbackStations, fetchRadioStations } from '../services/radioService';
import type { RadioListState } from '../types/radio.types';

/**
 * Station list via TanStack Query (rule 07 §2 — server state lives in the
 * query cache, never in useState + useEffect). Cairo is always first.
 *
 * Failure policy (legacy defect: silent failure): on a failed request the
 * section still shows the static snapshot AND the state reports `failed`,
 * so the component renders a visible error message instead of silence.
 * The list is reference data — long staleTime, no refetch on focus.
 */
export function useRadioStations(): RadioListState {
  const query = useQuery({
    queryKey: ['radio', 'stations'],
    queryFn: () => fetchRadioStations(),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  if (query.isPending) return { status: 'loading' };
  if (query.isError) return { status: 'failed', stations: fallbackStations() };
  return { status: 'ready', stations: query.data, fromFallback: false };
}
