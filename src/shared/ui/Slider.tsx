import * as RadixSlider from '@radix-ui/react-slider';
import { cn } from './cn';

type SliderProps = {
  /** القيمة الحالية (مصفوفة — Radix يدعم مقابض متعددة). */
  value: number[];
  onValueChange: (value: number[]) => void;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  /** تسمية وصولية للمقبض (من i18n) — تُقرأها قارئات الشاشة. */
  label: string;
  disabled?: boolean | undefined;
  className?: string | undefined;
};

/**
 * منزلق — مبني على Radix Slider (أسهم لوحة المفاتيح، ARIA كامل).
 * الاتجاه يُقرأ من `document.dir` فيمرّر لـ Radix (عربي RTL أولًا).
 * لا `<input type="range">` أصلي في أي مكان.
 *
 * @example
 * ```tsx
 * <Slider label={t('radio.volume')} value={[volume]} onValueChange={([v]) => setVolume(v ?? 0)} max={100} />
 * ```
 */
export function Slider({
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  disabled,
  className,
}: SliderProps) {
  const dir = typeof document !== 'undefined' ? document.documentElement.dir : 'ltr';

  return (
    <RadixSlider.Root
      dir={dir === 'rtl' ? 'rtl' : 'ltr'}
      value={value}
      onValueChange={onValueChange}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      aria-label={label}
      className={cn(
        'relative flex min-h-11 w-full touch-none items-center select-none',
        disabled && 'opacity-60',
        className,
      )}
    >
      <RadixSlider.Track className="relative h-2 grow overflow-hidden rounded-pill bg-surface-sunken shadow-track-recess">
        <RadixSlider.Range className="absolute h-full bg-primary" />
      </RadixSlider.Track>
      {value.map((_, index) => (
        <RadixSlider.Thumb
          // المفتاح مستقر: ترتيب المقابض لا يتغير أثناء حياة المنزلق.
          key={`thumb-${index}`}
          aria-label={label}
          className="block size-5 shrink-0 rounded-full border-2 border-primary-ink bg-surface-raised shadow-cap-lift transition-colors duration-(--duration-base) focus:border-focus focus:outline-none disabled:cursor-not-allowed"
        />
      ))}
    </RadixSlider.Root>
  );
}
