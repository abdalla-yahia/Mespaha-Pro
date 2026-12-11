/**
 * Query key factory — المكان الوحيد الذي تُبنى فيه مفاتيح TanStack Query.
 * أي موديول يحتاج مفتاحًا جديدًا يضيفه هنا، لا يبني مصفوفة يدويًا.
 */
export const queryKeys = {
  prayer: {
    all: ['prayer'] as const,
    calendarByCity: ({
      city,
      country,
      year,
      month,
    }: {
      city: string;
      country: string;
      year: number;
      month: number;
    }) => [...queryKeys.prayer.all, 'calendarByCity', city, country, year, month] as const,
  },
  weather: {
    all: ['weather'] as const,
    current: ({ latitude, longitude }: { latitude: number; longitude: number }) =>
      [...queryKeys.weather.all, 'current', latitude, longitude] as const,
  },
  radio: {
    all: ['radio'] as const,
    list: () => [...queryKeys.radio.all, 'list'] as const,
  },
  audio: {
    all: ['audio'] as const,
    recitations: () => [...queryKeys.audio.all, 'recitations'] as const,
  },
  moshaf: {
    all: ['moshaf'] as const,
    page: (pageNumber: number) => [...queryKeys.moshaf.all, 'page', pageNumber] as const,
  },
} as const;
