import type { ReactNode } from 'react';
import { cn } from './cn';

export type BadgeTone = 'neutral' | 'primary' | 'gold' | 'success' | 'danger' | 'info' | 'rose';

type BadgeProps = {
  /** النغمة الدلالية — اللون لا يحمل المعنى وحده؛ النص يوضحه دائمًا. */
  tone?: BadgeTone | undefined;
  size?: 'sm' | 'md' | undefined;
  children: ReactNode;
  className?: string | undefined;
};

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-bg-subtle text-text-soft',
  primary: 'bg-primary-soft text-primary-ink',
  gold: 'bg-gold-soft text-gold-deep',
  success: 'bg-success-soft text-success-ink',
  danger: 'bg-danger-soft text-danger-ink',
  info: 'bg-info-soft text-info-ink',
  rose: 'bg-rose-soft text-rose-ink',
};

/**
 * شارة صغيرة — حالة، عدّاد، وسم. ذهبي هنا «مجوهرات» (impeccable):
 * نص ذهبي داكن آمن على خلفية ذهبية فاتحة، لا ذهب على ورق.
 *
 * @example
 * ```tsx
 * <Badge tone="gold">الصلاة القادمة</Badge>
 * <Badge tone="danger">مباشر</Badge>
 * ```
 */
export function Badge({ tone = 'neutral', size = 'sm', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-pill font-bold',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
