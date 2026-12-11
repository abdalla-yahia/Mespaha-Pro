/**
 * المسافات — مقاس واحد بمضاعفات 4px. لا قيم عشوائية خارج هذا الملف.
 *
 * Tailwind v4 يولّد أدوات المسافات ديناميكيًا من قاعدة 0.25rem،
 * فـ `p-4` = 16px و`gap-6` = 24px هنا بالضبط؛ هذا الملف هو المرجع
 * المكتوب (typed) لنفس المقاس عند الحاجة إليه في JS.
 */
export const space = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
} as const;

export type SpaceKey = keyof typeof space;

/** قيمة المسافة بـ px مع الوحدة، للاستخدام في JS عند الضرورة. */
export function spacePx(key: SpaceKey): string {
  return `${space[key]}px`;
}

/** الحد الأدنى لمساحة اللمس (قاعدة 03-frontend §9): 44×44px. */
export const minTouchTarget = 44;
