/**
 * الألوان — الأدوار الدلالية فقط، لا ألوان حرفية في المكوّنات.
 *
 * الاتجاه المقفول: زمردي / ذهبي / كريمي من جولة مسبحة السابقة.
 * - الفاتح هو الافتراضي المصمَّم (النظام الحالي فاتح).
 * - الداكن مجموعة توكنز كاملة مصمَّمة بذاتها، لا opacity فوق الفاتح.
 * - الذهبي «مجوهرات» فقط (impeccable): لا نص ذهبي على ورق أبدًا؛
 *   النص الذهبي الآمن هو `goldDeep` فقط (فاتح 5.47:1، داكن 10.96:1).
 * - كل أزواج النص/الخلفية هنا تحقَّق منها حسابيًا بـ WCAG AA (≥ 4.5:1)؛
 *   انظر `docs` في `src/shared/DESIGN-SYSTEM.md`.
 *
 * القيم الحية تعيش في `tokens.css` (`:root` و`[data-theme="dark"]`)؛
 * هذا الملف هو المرجع المكتوب (typed) لنفس القيم، وتُطابَق القيمتان
 * بفحص آلي عند التحقق (لا تُغيّر هنا دون تغيير `tokens.css`).
 */

export type ThemeName = 'light' | 'dark';

/** كل الأدوار الدلالية للألوان. المفتاح camelCase، واسم متغير CSS المقابل kebab-case. */
export type ColorPalette = {
  /** خلفية الصفحة (ورق). */
  bg: string;
  /** خلفية ثانوية هادئة (عظم). */
  bgSubtle: string;
  /** خلفية البطاقات. */
  surface: string;
  /** سطح مرتفع (حوارات، قوائم منسدلة). */
  surfaceRaised: string;
  /** سطح غائر (مسارات منزلقة، حقول غير نشطة). */
  surfaceSunken: string;
  /** ستارة فوق المحتوى خلف الحوارات. */
  overlay: string;
  /** نص أساسي (حبر). */
  text: string;
  /** نص ثانوي. */
  textSoft: string;
  /** نص خافت (تسميات، نص مساعد). */
  textMuted: string;
  /** حدّ خفيف. */
  border: string;
  /** حدّ قوي. */
  borderStrong: string;
  /** اللون الأساسي (زمردي) — خلفية الأزرار الأساسية. */
  primary: string;
  /** الأساسي عند التحويم. */
  primaryHover: string;
  /** زمردي عميق (شريط الصلاة القادمة). */
  primaryDeep: string;
  /** نص زمردي على خلفية فاتحة ملوّنة. */
  primaryInk: string;
  /** خلفية ملوّنة فاتحة (شارة، تمييز). */
  primarySoft: string;
  /** نص فوق الأساسي (أبيض). */
  primaryOn: string;
  /** ذهبي — مجوهرات فقط: حدود، نقاط مضيئة، شارات. لا نص عليه إلا `goldOn`. */
  gold: string;
  /** ذهبي داكن — النص الذهبي الآمن الوحيد على الورق. */
  goldDeep: string;
  /** خلفية ذهبية فاتحة. */
  goldSoft: string;
  /** ذهبي فاتح (نص فوق الزمردي العميق). */
  goldLight: string;
  /** نص فوق الذهبي (حبر داكن). */
  goldOn: string;
  /** خطر — خلفية زر الخطر (fill فقط). نص الخطر هو `dangerInk` دائمًا:
   *  في الداكن لا يوجد لون أحمر واحد يصلح نصًا على الخلفية وزرًا
   *  بنص أبيض معًا (حسابيًا مستحيل)، فانفصل الدوران. */
  danger: string;
  /** خطر عند التحويم. */
  dangerHover: string;
  /** خلفية خطر فاتحة. */
  dangerSoft: string;
  /** نص خطر على خلفية داكنة ملوّنة — ونص الخطأ في الحقول في كلتا السمتين. */
  dangerInk: string;
  /** نص فوق الخطر (أبيض). */
  dangerOn: string;
  /** وردي — نص وشارة. */
  rose: string;
  /** خلفية وردية فاتحة. */
  roseSoft: string;
  /** نص وردي على خلفية داكنة ملوّنة. */
  roseInk: string;
  /** معلومات — روابط ونص معلومات. */
  info: string;
  /** خلفية معلومات فاتحة. */
  infoSoft: string;
  /** نص معلومات على خلفية داكنة ملوّنة. */
  infoInk: string;
  /** نجاح. */
  success: string;
  /** خلفية نجاح فاتحة. */
  successSoft: string;
  /** نص نجاح على خلفية داكنة ملوّنة. */
  successInk: string;
  /** حلقة التركيز المرئية. */
  focus: string;
  /** خلفية النص المحدَّد. */
  selectionBg: string;
  /** نص محدَّد. */
  selectionText: string;
};

/** الفاتح — النظام الحالي (ورق #F7F3E8، حبر #1C2420: تباين 14.32:1). */
export const lightColors: ColorPalette = {
  bg: '#F7F3E8',
  bgSubtle: '#EFE9D8',
  surface: '#FFFDF7',
  surfaceRaised: '#FFFFFF',
  surfaceSunken: '#EFEAD9',
  overlay: 'rgba(16, 27, 21, 0.6)',
  text: '#1C2420',
  textSoft: '#3D4741',
  textMuted: '#4E5A52',
  border: '#D8CDB2',
  borderStrong: '#B9A87E',
  primary: '#0B5D3F',
  primaryHover: '#0A4D33',
  primaryDeep: '#083D29',
  primaryInk: '#0E3B2E',
  primarySoft: '#E3EFE7',
  primaryOn: '#FFFFFF',
  gold: '#C9A35A',
  goldDeep: '#7C5E10',
  goldSoft: '#F3E9CF',
  goldLight: '#F0D9A0',
  goldOn: '#1C2420',
  danger: '#A3131B',
  dangerHover: '#8A1017',
  dangerSoft: '#F7E3E2',
  dangerInk: '#7A0E14',
  dangerOn: '#FFFFFF',
  rose: '#A3134B',
  roseSoft: '#F7E3EC',
  roseInk: '#7A0E38',
  info: '#0B5CAD',
  infoSoft: '#E2EDF8',
  infoInk: '#0A4A8A',
  success: '#0F7A3D',
  successSoft: '#E2F2E7',
  successInk: '#0B5C2E',
  focus: '#0B5D3F',
  selectionBg: '#0B5D3F',
  selectionText: '#FFFFFF',
};

/**
 * الداكن — مجموعة مصمَّمة (أخضر ليلي عميق، لا تعتيم فوق الفاتح).
 * أبيض على الزمردي الداكن #1E7A52: 5.30:1؛ نص على الخلفية: 15.22:1.
 */
export const darkColors: ColorPalette = {
  bg: '#0F1B15',
  bgSubtle: '#132219',
  surface: '#16241D',
  surfaceRaised: '#1E2F27',
  surfaceSunken: '#0B150F',
  overlay: 'rgba(5, 10, 7, 0.7)',
  text: '#F1EEE3',
  textSoft: '#D5D2C4',
  textMuted: '#A8B2A6',
  border: '#2C3F34',
  borderStrong: '#55705F',
  primary: '#1E7A52',
  primaryHover: '#16603F',
  primaryDeep: '#0E3B2E',
  primaryInk: '#7ED0A8',
  primarySoft: '#173626',
  primaryOn: '#FFFFFF',
  gold: '#D4AF6A',
  goldDeep: '#E3C98F',
  goldSoft: '#2A2413',
  goldLight: '#E8D5A4',
  goldOn: '#1C2420',
  danger: '#A52A2A',
  dangerHover: '#8E2222',
  dangerSoft: '#3A1A1C',
  dangerInk: '#F08080',
  dangerOn: '#FFFFFF',
  rose: '#F08BB8',
  roseSoft: '#3A1E2C',
  roseInk: '#F5A8C8',
  info: '#7FB8F0',
  infoSoft: '#16283A',
  infoInk: '#A8CCF5',
  success: '#5EC98A',
  successSoft: '#142E1F',
  successInk: '#8ADFA9',
  focus: '#7ED0A8',
  selectionBg: '#1E7A52',
  selectionText: '#FFFFFF',
};

export const colorThemes: Record<ThemeName, ColorPalette> = {
  light: lightColors,
  dark: darkColors,
};

/** يحوّل مفتاح الدور camelCase إلى اسم متغير CSS، مثال: `primaryHover` ← `--color-primary-hover`. */
export function colorVarName(role: keyof ColorPalette): string {
  return `--color-${role.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
}

/** مرجع `var(--color-…)` لدور لوني، للاستخدام في الأنماط المضمّنة عند الضرورة. */
export function colorVar(role: keyof ColorPalette): string {
  return `var(${colorVarName(role)})`;
}
