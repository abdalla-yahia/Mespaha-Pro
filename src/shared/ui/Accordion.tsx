import * as RadixAccordion from '@radix-ui/react-accordion';
import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { ChevronDown } from '@/shared/icons';
import { motionTokens } from '@/shared/tokens';
import { cn } from './cn';

export type AccordionItem = {
  value: string;
  /** نص الزر (العنوان). */
  trigger: ReactNode;
  /** المحتوى المطوي. */
  content: ReactNode;
  disabled?: boolean | undefined;
};

type AccordionProps = {
  items: readonly AccordionItem[];
  /** `single`: عنصر واحد مفتوح. `multiple`: عدة عناصر. */
  type?: 'single' | 'multiple' | undefined;
  defaultValue?: string | string[] | undefined;
  collapsible?: boolean | undefined;
};

/**
 * أكورديون — مبني على Radix Accordion (لوحة مفاتيح، ARIA).
 * الحركة شفافية فقط عند الفتح (لا ارتفاع — قاعدة الحركة).
 *
 * @example
 * ```tsx
 * <Accordion
 *   type="single"
 *   collapsible
 *   items={[{ value: 'how', trigger: 'كيف أستخدم المسبحة؟', content: <p>…</p> }]}
 * />
 * ```
 */
export function Accordion({
  items,
  type = 'single',
  defaultValue,
  collapsible = true,
}: AccordionProps) {
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? 0 : motionTokens.duration.base;

  const rootProps =
    type === 'single'
      ? {
          type: 'single' as const,
          collapsible,
          defaultValue: typeof defaultValue === 'string' ? defaultValue : undefined,
        }
      : {
          type: 'multiple' as const,
          defaultValue: Array.isArray(defaultValue) ? defaultValue : undefined,
        };

  return (
    <RadixAccordion.Root
      {...rootProps}
      className="w-full rounded-card border border-border bg-surface"
    >
      {items.map((item) => (
        <RadixAccordion.Item
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          className="border-b border-border last:border-b-0"
        >
          <RadixAccordion.Header>
            <RadixAccordion.Trigger
              className={cn(
                'flex min-h-11 w-full items-center justify-between gap-2 px-4 py-3 text-start text-base font-bold text-text',
                'transition-colors duration-(--duration-base) hover:bg-bg-subtle',
                'disabled:cursor-not-allowed disabled:opacity-60',
                '[&[data-state=open]>svg]:rotate-180',
              )}
            >
              {item.trigger}
              <ChevronDown
                className="size-5 shrink-0 text-text-muted transition-transform duration-(--duration-base)"
                aria-hidden="true"
              />
            </RadixAccordion.Trigger>
          </RadixAccordion.Header>
          <RadixAccordion.Content className="overflow-hidden px-4 pb-4 text-base text-text-soft">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration, ease: motionTokens.ease.entrance }}
            >
              {item.content}
            </motion.div>
          </RadixAccordion.Content>
        </RadixAccordion.Item>
      ))}
    </RadixAccordion.Root>
  );
}
