import { cn } from './cn';

type SkeletonProps = {
  /** الشكل: نص (سطر)، مستطيل، دائرة. */
  variant?: 'text' | 'rect' | 'circle' | undefined;
  className?: string | undefined;
};

/**
 * هيكل عظمي — يطابق تخطيط المحتوى الحقيقي فلا يقفز التخطيط
 * عند وصول البيانات (03-frontend §10). مخفي عن قارئ الشاشة.
 *
 * @example
 * ```tsx
 * <Skeleton variant="text" className="h-5 w-3/4" />
 * <Skeleton variant="circle" className="size-12" />
 * ```
 */
export function Skeleton({ variant = 'rect', className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse bg-surface-sunken',
        variant === 'text' && 'h-4 rounded-sm',
        variant === 'rect' && 'rounded-md',
        variant === 'circle' && 'rounded-pill',
        className,
      )}
    />
  );
}
