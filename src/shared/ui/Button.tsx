import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { LoaderCircle } from '@/shared/icons';
import { cn } from './cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = {
  /** الشكل الدلالي. */
  variant?: ButtonVariant | undefined;
  /** الحجم — `md` و`lg` يحققان هدف اللمس 44px؛ `sm` للسياقات الكثيفة فقط. */
  size?: ButtonSize | undefined;
  /** يعرض مؤشر تحميل ويمنع النقر المزدوج. */
  isLoading?: boolean | undefined;
  /** يملأ عرض الحاوية. */
  fullWidth?: boolean | undefined;
  /** أيقونة قبل النص (اتجاهية: أضف `iconFlipClass` عند الحاجة). */
  startIcon?: ReactNode | undefined;
  /** أيقونة بعد النص. */
  endIcon?: ReactNode | undefined;
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>;

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-on shadow-sm hover:bg-primary-hover active:bg-primary-deep',
  secondary:
    'border border-border-strong bg-surface text-text shadow-xs hover:bg-bg-subtle active:bg-surface-sunken',
  ghost: 'bg-transparent text-primary-ink hover:bg-primary-soft active:bg-primary-soft',
  danger: 'bg-danger text-danger-on shadow-sm hover:bg-danger-hover active:bg-danger-hover',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 min-h-9 gap-1.5 px-3 text-sm',
  md: 'h-11 min-h-11 gap-2 px-4 text-base',
  lg: 'h-12 min-h-12 gap-2 px-6 text-lg',
};

/**
 * الزر الأساسي — كل الأزرار في التطبيق تمر من هنا.
 *
 * الحالات: افتراضي/تحويم/نشط/معطّل/تحميل. التركيز مرئي عبر
 * `:focus-visible` العام في `tokens.css`.
 *
 * @example
 * ```tsx
 * <Button variant="primary" onClick={onSave} isLoading={saving}>
 *   حفظ التغييرات
 * </Button>
 * <Button variant="ghost" aria-label={t('common.close')} onClick={onClose}>
 *   <X aria-hidden="true" />
 * </Button>
 * ```
 */
export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  startIcon,
  endIcon,
  children,
  disabled,
  type = 'button',
  className,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled === true || isLoading;
  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={cn(
        'inline-flex items-center justify-center rounded-button font-bold',
        'transition-colors duration-(--duration-base) ease-(--ease-standard)',
        'active:translate-y-px',
        'disabled:cursor-not-allowed disabled:opacity-60',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {isLoading ? <LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> : startIcon}
      {children}
      {!isLoading && endIcon}
    </button>
  );
}
