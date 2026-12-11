import * as RadixProgress from '@radix-ui/react-progress';
import { cn } from './cn';

type ProgressProps = {
  /** القيمة الحالية (0–100 افتراضيًا). */
  value: number;
  max?: number | undefined;
  /** تسمية وصولية (من i18n) — تُقرأها قارئات الشاشة. */
  label: string;
  /** نص ظاهر بجانب الشريط (مثال: «60%»). */
  valueLabel?: string | undefined;
  className?: string | undefined;
};

/**
 * شريط تقدّم — مبني على Radix Progress (`role="progressbar"`).
 * الاتجاه يُقرأ من `document.dir` (عربي RTL أولًا).
 * لا `<progress>` أصلي في أي مكان.
 *
 * @example
 * ```tsx
 * <Progress label={t('moshaf.downloading')} value={downloaded} valueLabel={`${downloaded}%`} />
 * ```
 */
export function Progress({ value, max = 100, label, valueLabel, className }: ProgressProps) {
  const dir = typeof document !== 'undefined' ? document.documentElement.dir : 'ltr';
  const clamped = Math.min(Math.max(value, 0), max);
  const percent = max === 0 ? 0 : (clamped / max) * 100;

  return (
    <div className={cn('flex w-full items-center gap-3', className)}>
      <RadixProgress.Root
        dir={dir === 'rtl' ? 'rtl' : 'ltr'}
        value={clamped}
        max={max}
        aria-label={label}
        className="relative h-2 flex-1 overflow-hidden rounded-pill bg-surface-sunken shadow-track-recess"
      >
        <RadixProgress.Indicator
          className="h-full rounded-pill bg-primary transition-transform duration-(--duration-base) ease-(--ease-standard)"
          style={{ transform: `translateX(-${100 - percent}%)` }}
        />
      </RadixProgress.Root>
      {valueLabel && (
        <span className="tnum shrink-0 text-sm font-bold text-text-muted">{valueLabel}</span>
      )}
    </div>
  );
}
