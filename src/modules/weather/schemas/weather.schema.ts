/** مخطط Zod لرد Open-Meteo — درجة الحرارة الحالية فقط. */
import { z } from 'zod';

export const weatherResponseSchema = z.object({
  current: z.object({
    temperature_2m: z.number(),
  }),
});

export type WeatherResponse = z.infer<typeof weatherResponseSchema>;
