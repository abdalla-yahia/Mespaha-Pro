import { z } from 'zod';
import { normalizeSiteUrl } from '../utils/normalizeUrl';

/**
 * Add-site form schema (rule 03 §5: React Hook Form + Zod, same shape the
 * server would use). Error messages are i18n **codes** (`required`,
 * `invalidUrl`, `tooLong`) — the component translates them, so no
 * user-facing string lives in the schema.
 */
export const siteFormSchema = z.object({
  name: z.string().trim().min(1, { error: 'required' }).max(100, { error: 'tooLong' }),
  url: z
    .string()
    .trim()
    .min(1, { error: 'required' })
    .transform(normalizeSiteUrl)
    .pipe(z.string().url({ error: 'invalidUrl' })),
});

export type SiteFormOutput = z.infer<typeof siteFormSchema>;

/** Runtime validation for a stored user site — never `as`-cast storage data. */
export const storedSiteSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  url: z.string().url(),
});

export const storedSitesSchema = z.array(storedSiteSchema);
