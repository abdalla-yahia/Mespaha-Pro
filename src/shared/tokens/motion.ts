/**
 * الحركة — المدد والتسريعات الوحيدة المسموح بها.
 *
 * القواعد (04-design-system-and-ui §6):
 * - حركة تجيب على فعل المستخدم فقط (فتح، إغلاق، تأكيد، إزالة)؛
 *   لا fade-and-slide عامًا عند التمرير.
 * - تحويل (transform) وشفافية (opacity) فقط — لا width/height/top/left.
 * - 120–200ms للتفاعلات الدقيقة، 200–320ms للانتقالات،
 *   320–500ms لتسلسل على مستوى الصفحة.
 * - `prefers-reduced-motion` محترم في كل مكان (انظر `tokens.css`
 *   والخطاف `usePrefersReducedMotion` أدناه).
 *
 * في Tailwind تُستخدم عبر الصيغة `duration-(--duration-base)` و
 * `ease-(--ease-standard)`؛ وفي `motion/react` عبر `motionTokens`.
 */
export const durations = {
  /** فوري — بديل الحركة عند تقليل الحركة. */
  instant: 0,
  /** تفاعل دقيق: تحويم، ضغط. */
  fast: 120,
  /** انتقال افتراضي: فتح قائمة، تبديل. */
  base: 200,
  /** انتقال أكبر: حوار، لوحة. */
  slow: 320,
  /** تسلسل على مستوى الصفحة. */
  page: 500,
} as const;

export type DurationKey = keyof typeof durations;

export const easings = {
  /** الافتراضي — دخول وخروج متوازنان. */
  standard: 'cubic-bezier(0.2, 0, 0, 1)',
  /** دخول — يبدأ بطيئًا وينتهي بسرعة. */
  entrance: 'cubic-bezier(0, 0, 0.2, 1)',
  /** خروج — يبدأ بسرعة وينتهي بطيئًا. */
  exit: 'cubic-bezier(0.4, 0, 1, 1)',
} as const;

export type EasingKey = keyof typeof easings;

/** إعدادات `motion/react` الجاهزة — مدد بالثواني كما يتوقعها `motion`. */
export const motionTokens = {
  duration: {
    fast: durations.fast / 1000,
    base: durations.base / 1000,
    slow: durations.slow / 1000,
    page: durations.page / 1000,
  },
  ease: {
    standard: [0.2, 0, 0, 1] as const,
    entrance: [0, 0, 0.2, 1] as const,
    exit: [0.4, 0, 1, 1] as const,
  },
} as const;

/** هل يفضّل المستخدم تقليل الحركة؟ (قراءة لمرة واحدة، للمنطق في JS). */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
