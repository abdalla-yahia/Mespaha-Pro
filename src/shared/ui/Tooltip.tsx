import * as RadixTooltip from '@radix-ui/react-tooltip';
import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { motionTokens } from '@/shared/tokens';

/**
 * تلميح — بديل `title="…"` الوحيد. لا سمة `title` في أي مكان.
 * المحتوى نص أو عقدة؛ المنادِي يمرّر العنصر المُعلَّم كطفل.
 * الحركة داخل المحتوى (لا على عنصر Radix نفسه) حتى لا تتعارض
 * مع تموضع Radix.
 *
 * @example
 * ```tsx
 * <Tooltip content={t('tasbih.counterHint')}>
 *   <button type="button" aria-label={t('tasbih.counter')}>
 *     <Counter />
 *   </button>
 * </Tooltip>
 * ```
 */
export function Tooltip({
  content,
  children,
  side = 'top',
  align = 'center',
  delayDuration = 300,
}: {
  /** محتوى التلميح (نص من i18n عادةً). */
  content: ReactNode;
  /** العنصر المُعلَّم — يجب أن يقبل `ref` (زر، رابط…). */
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left' | undefined;
  align?: 'start' | 'center' | 'end' | undefined;
  /** مدة التأخير قبل الظهور بالمللي ثانية. */
  delayDuration?: number | undefined;
}) {
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? 0 : motionTokens.duration.fast;

  return (
    <RadixTooltip.Provider delayDuration={delayDuration}>
      <RadixTooltip.Root>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content
            side={side}
            align={align}
            sideOffset={6}
            className="z-tooltip max-w-xs rounded-md border border-border bg-surface-raised text-sm text-text shadow-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration, ease: motionTokens.ease.entrance }}
              className="px-3 py-2"
            >
              {content}
            </motion.div>
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
}
