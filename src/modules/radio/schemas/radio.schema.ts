import { z } from 'zod';

/**
 * Runtime validation for the mp3quran.net radios API response.
 * Never `as`-cast network data — parse it with Zod and let the type be
 * inferred (rule 02 §5). The API returns `{ radios: [{ id, name, url, ... }] }`.
 */
export const radioStationSchema = z.object({
  id: z.union([z.string(), z.number()]).transform((value) => String(value)),
  name: z.string().min(1),
  url: z.string().url(),
});

export const radiosResponseSchema = z.object({
  radios: z.array(radioStationSchema),
});

export type RadioStationParsed = z.infer<typeof radioStationSchema>;
