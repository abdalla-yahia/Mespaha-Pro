import * as RadixTabs from '@radix-ui/react-tabs';
import type { ReactNode } from 'react';
import { cn } from './cn';

/**
 * تبويبات — مبنية على Radix Tabs (أسهم لوحة مفاتيح، ARIA).
 * التركيبة: `Tabs` ← `TabsList` ← `TabsTrigger`، و`TabsContent`
 * لكل قيمة. الاتجاه يُقرأ من `document.dir` (عربي RTL أولًا).
 *
 * @example
 * ```tsx
 * <Tabs defaultValue="today">
 *   <TabsList aria-label={t('prayer.tabs')}>
 *     <TabsTrigger value="today">اليوم</TabsTrigger>
 *     <TabsTrigger value="week">الأسبوع</TabsTrigger>
 *   </TabsList>
 *   <TabsContent value="today">…</TabsContent>
 *   <TabsContent value="week">…</TabsContent>
 * </Tabs>
 * ```
 */
export function Tabs({
  children,
  defaultValue,
  value,
  onValueChange,
}: {
  children: ReactNode;
  defaultValue?: string | undefined;
  value?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
}) {
  const dir = typeof document !== 'undefined' ? document.documentElement.dir : 'ltr';
  return (
    <RadixTabs.Root
      dir={dir === 'rtl' ? 'rtl' : 'ltr'}
      defaultValue={defaultValue}
      value={value}
      onValueChange={onValueChange}
      className="w-full"
    >
      {children}
    </RadixTabs.Root>
  );
}

export function TabsList({
  children,
  className,
  ...rest
}: {
  children: ReactNode;
  className?: string | undefined;
  'aria-label': string;
}) {
  return (
    <RadixTabs.List
      className={cn(
        'inline-flex items-center gap-1 rounded-pill bg-surface-sunken p-1 shadow-track-recess',
        className,
      )}
      {...rest}
    >
      {children}
    </RadixTabs.List>
  );
}

export function TabsTrigger({
  children,
  value,
  className,
  disabled,
}: {
  children: ReactNode;
  value: string;
  className?: string | undefined;
  disabled?: boolean | undefined;
}) {
  return (
    <RadixTabs.Trigger
      value={value}
      disabled={disabled}
      className={cn(
        'inline-flex min-h-10 items-center justify-center rounded-pill px-4 text-base font-bold text-text-muted',
        'transition-colors duration-(--duration-base) ease-(--ease-standard)',
        'hover:text-text data-[state=active]:bg-surface-raised data-[state=active]:text-text data-[state=active]:shadow-cap-lift',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
    >
      {children}
    </RadixTabs.Trigger>
  );
}

export function TabsContent({
  children,
  value,
  className,
}: {
  children: ReactNode;
  value: string;
  className?: string | undefined;
}) {
  return (
    <RadixTabs.Content value={value} className={cn('pt-4 outline-none', className)}>
      {children}
    </RadixTabs.Content>
  );
}
