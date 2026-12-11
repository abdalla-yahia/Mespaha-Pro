/**
 * أنصاف الأقطار — متدرجة بالهرمية (impeccable: صغيرة ودقيقة).
 *
 * قاعدة الاستخدام:
 * - `xs`/`sm`: شارات، شرائح، أغطية أدوات صغيرة.
 * - `button`: كل الأزرار (10px).
 * - `md`/`lg`: حقول، بطاقات صغيرة.
 * - `card`: البطاقات (14px).
 * - `sheet`: الألواح والحوارات (16px).
 * - `pill`: مفتاح التبديل وشارة العدّاد.
 * لا نصف قطر عشوائيًا خارج هذا المقاس.
 */
export const radius = {
  xs: 3,
  sm: 6,
  md: 8,
  button: 10,
  lg: 12,
  card: 14,
  sheet: 16,
  pill: 999,
} as const;

export type RadiusKey = keyof typeof radius;

/** قيمة نصف القطر بـ px مع الوحدة. */
export function radiusPx(key: RadiusKey): string {
  return `${radius[key]}px`;
}
