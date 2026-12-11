import { LoaderCircle } from '@/shared/icons';
import { cn } from './cn';

type SpinnerProps = {
  /** الحجم. */
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** تسمية لقارئ الشاشة؛ تُغلَّف بـ `role="status"`. */
  label?: string | undefined;
  className?: string | undefined;
};

const sizeClasses = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-10',
} as const;

/**
 * مؤشر تحميل دوّار — للعمليات القصيرة داخل زر أو زر أداة.
 * لعرض بيانات كاملة استخدم `Skeleton` بدلًا منه (03-frontend §10:
 * هياكل عظمية لا دوّارات).
 *
 * @example
 * ```tsx
 * <Spinner label={t('common.loading')} />
 * ```
 */
export function Spinner({ size = 'md', label, className }: SpinnerProps) {
  const icon = (
    <LoaderCircle
      className={cn('animate-spin text-primary', sizeClasses[size], className)}
      aria-hidden="true"
    />
  );
  if (label) {
    return (
      <span role="status" className="inline-flex items-center gap-2">
        {icon}
        <span className="sr-only">{label}</span>
      </span>
    );
  }
  return icon;
}
