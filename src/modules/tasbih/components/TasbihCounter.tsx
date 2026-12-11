import { useRef, useState } from 'react';
import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { useTasbih } from '../hooks/useTasbih';
import { playClickSound } from '../utils/clickSound';
import { formatCount } from '../utils/formatCount';
import { createTranslator, type Locale } from '../utils/translate';
import { TasbihActions } from './TasbihActions';
import { useLocale } from '@/shared/i18n';
import './TasbihCounter.css';

export type TasbihCounterProps = {
  locale?: Locale;
};

/**
 * Public component of the tasbih module — rendered by `HomePage`.
 * The section title (`عدّاد الذكر`) sits above the circle and is the
 * label. Inside the circle there is ONLY the live count number — no
 * label text of any kind, and no saved-count line (`الاسم = العدد`)
 * anywhere in the component: the mockup shows the number alone, and
 * the saved count is still reachable through حفظ/استرجاع (the store
 * keeps it; only the duplicate display was removed).
 *
 * The counter circle (mockup): an emerald disc (`bg-primary`) with a
 * thick gold ring (`border-gold`) and a white digit. The disc keeps its
 * measured size (`min(350px, 84vw)` — 350px at 1440/768, 302px at 360)
 * as the audit confirmed; the three-column home row only switches to
 * three columns at `xl` (≥1280px), where the column (~349px) fits it.
 * When a dhikr phrase is selected its light pastel accent tints the
 * disc instead, and the digit turns dark (`text-text`) so it stays
 * readable on the light tint (contrast ≥ 9:1 on every accent).
 * The circle is a real `<button>`, so Enter/Space work natively;
 * `prefers-reduced-motion` disables the press animation.
 * Fix2 pulse: every tap spawns a gold ring (`.tasbih-ripple`) that
 * expands ~16% around the circle and fades out over 0.7s, then
 * removes itself; a new ring is spawned on every tap. The ring is
 * absolutely positioned inside the button, so the disc size never
 * changes, and it is hidden entirely under
 * `prefers-reduced-motion: reduce` (see `TasbihCounter.css`).
 * Colours are shared design tokens. Default state passes WCAG AA in
 * both themes (white on primary 7.92:1 light / 5.30:1 dark; the gold
 * ring is decorative).
 */
export function TasbihCounter({ locale }: TasbihCounterProps) {
  const globalLocale = useLocale();
  const effectiveLocale = locale ?? globalLocale;
  const t = createTranslator(effectiveLocale === 'en' ? en : ar);
  const { count, accent, notice, increment } = useTasbih(effectiveLocale);
  // Pulse rings, one per tap: each id spawns a `.tasbih-ripple` span
  // that removes itself on `animationend`. Kept to the last few so
  // a missing `animationend` (e.g. jsdom) can never grow the DOM.
  const [ripples, setRipples] = useState<number[]>([]);
  const rippleId = useRef(0);

  return (
    <section
      aria-labelledby="tasbih-title"
      className="flex min-w-0 flex-col items-center text-center"
    >
      <h2 id="tasbih-title">{t('tasbih.title')}</h2>
      <button
        type="button"
        aria-label={t('tasbih.counter.ariaLabel')}
        onClick={() => {
          playClickSound();
          increment();
          const id = (rippleId.current += 1);
          setRipples((prev) => [...prev.slice(-4), id]);
        }}
        style={accent ? { backgroundColor: accent } : undefined}
        className={`relative flex aspect-square w-[min(350px,84vw)] items-center justify-center rounded-full border-[6px] border-gold bg-primary text-[clamp(3.5rem,20vw,6.25rem)] font-black shadow-md transition-transform duration-75 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 active:scale-90 motion-reduce:transform-none motion-reduce:transition-none ${
          accent ? 'text-text' : 'text-primary-on'
        }`}
      >
        {ripples.map((id) => (
          <span
            key={id}
            aria-hidden="true"
            className="tasbih-ripple"
            onAnimationEnd={() => setRipples((prev) => prev.filter((r) => r !== id))}
          />
        ))}
        <span className="relative">{formatCount(count, effectiveLocale)}</span>
      </button>
      {notice ? <p role="status">{notice}</p> : null}
      <TasbihActions locale={effectiveLocale} />
    </section>
  );
}
