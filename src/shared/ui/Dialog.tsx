import * as RadixDialog from '@radix-ui/react-dialog';
import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { X } from '@/shared/icons';
import { motionTokens } from '@/shared/tokens';
import { cn } from './cn';

export type DialogSize = 'sm' | 'md' | 'lg';

type DialogProps = {
  /** مفتوح أم لا (مُتحكَّم فيه من المتصل). */
  open: boolean;
  /** يُستدعى عند الإغلاق (Esc، نقر الستارة، زر الإغلاق). */
  onClose: () => void;
  /** العنوان الظاهر والمعرِّف وصوليًا. */
  title: string;
  /** وصف اختياري تحت العنوان. */
  description?: string | undefined;
  /** تسمية زر الإغلاق من i18n. */
  closeLabel: string;
  /** الحجم — `md` الافتراضي. */
  size?: DialogSize | undefined;
  children: ReactNode;
};

const sizeClasses: Record<DialogSize, string> = {
  sm: 'w-[min(24rem,92vw)]',
  md: 'w-[min(28rem,92vw)]',
  lg: 'w-[min(42rem,92vw)]',
};

/**
 * نافذة حوار — مبنية على Radix Dialog: حبس تركيز، Esc، استعادة
 * التركيز للمنادِي، وستارة تمنع التفاعل مع الخلفية. الحركة تجيب
 * على الفتح فقط (تكبير خفيف + ظهور)، وتحترم تقليل الحركة.
 *
 * @example
 * ```tsx
 * <Dialog open={open} onClose={close} title={t('sites.add')} closeLabel={t('common.close')}>
 *   <SiteForm />
 * </Dialog>
 * ```
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  closeLabel,
  size = 'md',
  children,
}: DialogProps) {
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? 0 : motionTokens.duration.base;

  return (
    <RadixDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-overlay bg-overlay" />
        <RadixDialog.Content asChild>
          <motion.div
            role="dialog"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration, ease: motionTokens.ease.entrance }}
            className={cn(
              'fixed top-1/2 left-1/2 z-modal -translate-x-1/2 -translate-y-1/2',
              'rounded-sheet border border-border bg-surface-raised p-6 text-text shadow-lg',
              sizeClasses[size],
            )}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div className="flex min-w-0 flex-col gap-1">
                <RadixDialog.Title className="font-display text-xl font-bold">
                  {title}
                </RadixDialog.Title>
                {description && (
                  <RadixDialog.Description className="text-sm text-text-muted">
                    {description}
                  </RadixDialog.Description>
                )}
              </div>
              <RadixDialog.Close
                aria-label={closeLabel}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors duration-(--duration-base) hover:bg-bg-subtle hover:text-text"
              >
                <X className="size-5" aria-hidden="true" />
              </RadixDialog.Close>
            </div>
            {children}
          </motion.div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
