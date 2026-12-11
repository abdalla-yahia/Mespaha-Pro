/**
 * الطباعة — العائلات والمقاس والارتفاعات والأوزان.
 *
 * - الواجهة: Almarai (300/400/700/800) — تُحمَّل من Google Fonts مع
 *   `font-display: swap` وpreconnect (انظر `index.html`)؛ لا ملفات WOFF2
 *   محلية في المشروع القديم، فبقي التحميل عن بُعد هو نفسه.
 * - العناوين العربية: Amiri (400/700).
 * - نص القرآن: Amiri Quran (يُحمَّل مع الخطوط نفسها).
 * - الأرقام والمفاتيح والعدّادات: أرقام جدولية عبر `font-variant-numeric`
 *   (الصنف `.tnum` في `tokens.css`)، تطبيقًا لقاعدة impeccable
 *   «الأحادي يعني الآلة» دون خط أحادي إضافي.
 * - الأرقام اللاتينية تُعزل LTR داخل النص العربي عند العرض (قاعدة يومية).
 */

/** عائلات الخطوط — القيمة الكاملة لـ `font-family` في CSS. */
export const fontFamilies = {
  /** واجهة المستخدم — Almarai. */
  ui: "'Almarai', 'Segoe UI', Tahoma, sans-serif",
  /** عناوين عربية — Amiri. */
  display: "'Amiri', serif",
  /** نص القرآن — Amiri Quran. */
  quran: "'Amiri Quran', 'Amiri', serif",
  /** رموز وأرقام آلية — نظام أحادي. */
  mono: "ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, monospace",
} as const;

export type FontFamilyKey = keyof typeof fontFamilies;

/** مقاس الخط (rem) — 1rem = 16px. الأساس للجوال أولًا. */
export const fontSizes = {
  xs: '0.75rem', // 12px — أرضية أي نص وظيفي
  sm: '0.875rem', // 14px
  base: '1rem', // 16px — نص الجسم
  lg: '1.125rem', // 18px
  xl: '1.25rem', // 20px
  '2xl': '1.5rem', // 24px
  '3xl': '1.875rem', // 30px
  '4xl': '2.25rem', // 36px
  '5xl': '3rem', // 48px
  display: '4rem', // 64px — عدّاد التسبيح الكبير
} as const;

export type FontSizeKey = keyof typeof fontSizes;

/** ارتفاع السطر — العربي يحتاج هواءً أكثر من اللاتيني. */
export const lineHeights = {
  tight: 1.25,
  snug: 1.4,
  normal: 1.5,
  relaxed: 1.7, // نص الجسم العربي (النظام الحالي)
  loose: 1.9, // نص القرآن
} as const;

export type LineHeightKey = keyof typeof lineHeights;

/** الأوزان المستخدمة (Almarai 300/400/700/800، Amiri 400/700). */
export const fontWeights = {
  light: 300,
  normal: 400,
  bold: 700,
  extrabold: 800,
} as const;

export type FontWeightKey = keyof typeof fontWeights;

/** تتبّع الحروف — للتسميات الصغيرة المكتوبة بأحرف كبيرة فقط. */
export const letterSpacing = {
  normal: '0',
  wide: '0.12em',
} as const;
