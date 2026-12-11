import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from './cn';

type InputProps = {
  /** التسمية الظاهرة فوق الحقل (تُربط بـ `htmlFor`). */
  label: string;
  /** رسالة خطأ — تظهر أسفل الحقل وتُربط بـ `aria-describedby`. */
  error?: string | undefined;
  /** نص مساعد أسفل الحقل. */
  hint?: string | undefined;
  /** حجم الحقل. */
  size?: 'sm' | 'md' | undefined;
  /** أيقونة في بداية الحقل (زخرفية). */
  startIcon?: ReactNode | undefined;
  /** أيقونة في نهاية الحقل (زخرفية). */
  endIcon?: ReactNode | undefined;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>;

/**
 * حقل إدخال نصي — التسمية والخطأ والمساعدة مربوطة وصوليًا.
 * التحقق `onBlur` للنص و`onChange` للاختيارات (03-frontend §5)؛
 * رسائل الخطأ تأتي من i18n عبر الخاصية `error`، لا من المتصفح.
 *
 * @example
 * ```tsx
 * <Input
 *   label={t('sites.form.name')}
 *   error={errors.name?.message}
 *   hint={t('sites.form.nameHint')}
 *   value={name}
 *   onChange={(event) => setName(event.target.value)}
 * />
 * ```
 */
export function Input({
  label,
  error,
  hint,
  size = 'md',
  startIcon,
  endIcon,
  id,
  disabled,
  className,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex w-full flex-col gap-1.5', className)}>
      <label htmlFor={inputId} className="text-sm font-bold text-text">
        {label}
      </label>
      <div
        className={cn(
          'flex items-center gap-2 rounded-md border bg-surface text-text',
          'transition-colors duration-(--duration-base) ease-(--ease-standard)',
          'focus-within:border-focus',
          size === 'sm' ? 'min-h-10 px-3' : 'min-h-11 px-3',
          error ? 'border-danger-ink' : 'border-border-strong',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        {startIcon && (
          <span className="shrink-0 text-text-muted" aria-hidden="true">
            {startIcon}
          </span>
        )}
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-text-muted disabled:cursor-not-allowed"
          {...rest}
        />
        {endIcon && (
          <span className="shrink-0 text-text-muted" aria-hidden="true">
            {endIcon}
          </span>
        )}
      </div>
      {hint && !error && (
        <p id={hintId} className="text-sm text-text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-sm font-bold text-danger-ink">
          {error}
        </p>
      )}
    </div>
  );
}
