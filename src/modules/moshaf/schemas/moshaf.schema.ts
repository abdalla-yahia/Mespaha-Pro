/**
 * مخططات Zod لملفات JSON المنسوخة وقت البناء. لا يُستخدم `as` إطلاقًا على
 * بيانات قادمة من الشبكة أو من ملف — تُحلَّل هنا ويُستنتَج النوع منها.
 * ملاحظة: الأرقام في الملفات القديمة نصوص (`"page": "1"`)، فتُحوَّل بـ coerce.
 */
import { z } from 'zod';
import type { HafsAyahRow, TafsirEntry } from '../types/moshaf.types';

export const hafsAyahRowSchema = z.object({
  id: z.coerce.number().int(),
  jozz: z.coerce.number().int().min(1).max(30),
  page: z.coerce.number().int().min(1).max(604),
  sura_no: z.coerce.number().int().min(1).max(114),
  sura_name_ar: z.string().min(1),
  aya_no: z.coerce.number().int().min(1),
  aya_text: z.string(),
  aya_text_emlaey: z.string().min(1),
});

export const hafsIndexSchema = z.array(hafsAyahRowSchema).min(6236).max(6236);

export const tafseerEntrySchema = z.object({
  number: z.coerce.number().int().min(1).max(114),
  aya: z.coerce.number().int().min(1),
  text: z.string().min(1),
});

export const tafseerSchema = z.array(tafseerEntrySchema).min(6236).max(6236);

export type ParsedHafsIndex = HafsAyahRow[];
export type ParsedTafseer = TafsirEntry[];
