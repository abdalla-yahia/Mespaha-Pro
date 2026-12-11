/**
 * نقاط الكسر — جوال أولًا؛ القاعدة جوال، ونقاط الكسر تضيف فقط.
 * (03-frontend §9: sm ≥ 640، md ≥ 768، lg ≥ 1024، xl ≥ 1280، 2xl ≥ 1536)
 */
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type BreakpointKey = keyof typeof breakpoints;

/** استعلام وسائط `min-width` لنقطة كسر، للاستخدام في JS عند الضرورة. */
export function breakpointQuery(key: BreakpointKey): string {
  return `(min-width: ${breakpoints[key]}px)`;
}
