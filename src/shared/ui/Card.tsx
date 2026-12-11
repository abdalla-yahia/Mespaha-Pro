import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

type CardProps = {
  /** `default`: بطاقة على الورق. `raised`: سطح مرتفع. `flat`: بلا حدود ولا ظل. */
  variant?: 'default' | 'raised' | 'flat' | undefined;
  children: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

const variantClasses: Record<NonNullable<CardProps['variant']>, string> = {
  default: 'border border-border bg-surface shadow-sm',
  raised: 'border border-border bg-surface-raised shadow-md',
  flat: 'border-0 bg-transparent shadow-none',
};

/**
 * البطاقة — الحاوية الأساسية لكل قسم (مواقيت، طقس، حديث، راديو).
 * الأقسام الفرعية في الملف نفسه لأنها لا تُستخدم خارجه.
 *
 * @example
 * ```tsx
 * <Card>
 *   <CardHeader>
 *     <CardTitle>مواقيت الصلاة</CardTitle>
 *     <CardDescription>القاهرة — اليوم</CardDescription>
 *   </CardHeader>
 *   <CardContent>{/* … *\/}</CardContent>
 * </Card>
 * ```
 */
export function Card({ variant = 'default', children, className, ...rest }: CardProps) {
  return (
    <div className={cn('rounded-card', variantClasses[variant], className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex flex-col gap-1 px-6 pt-6', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2 className={cn('font-display text-xl font-bold text-text', className)} {...rest}>
      {children}
    </h2>
  );
}

export function CardDescription({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('text-sm text-text-muted', className)} {...rest}>
      {children}
    </p>
  );
}

export function CardContent({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('px-6 py-4', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex items-center gap-2 px-6 pb-6', className)} {...rest}>
      {children}
    </div>
  );
}
