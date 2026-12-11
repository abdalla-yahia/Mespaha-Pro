import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, CircleCheck, Info, TriangleAlert, X } from '@/shared/icons';
import { motionTokens } from '@/shared/tokens';
import { cn } from './cn';

export type ToastTone = 'success' | 'info' | 'danger' | 'neutral';

export type ToastOptions = {
  /** العنوان (اختياري). */
  title?: string | undefined;
  /** الوصف (اختياري — واحد منهما على الأقل مطلوب عمليًا). */
  description?: string | undefined;
  /** النغمة الدلالية. */
  tone?: ToastTone | undefined;
  /** مدة الظهور بالمللي ثانية قبل الإغلاق التلقائي. */
  durationMs?: number | undefined;
};

type ToastItem = {
  id: string;
  title: string | undefined;
  description: string | undefined;
  tone: ToastTone;
  durationMs: number;
};

type ToastContextValue = {
  /** يعرض تنبيهًا ويعيد معرّفه (لإغلاقه يدويًا عند الحاجة). */
  toast: (options: ToastOptions) => string;
  /** يغلق تنبيهًا بمعرّفه. */
  dismiss: (id: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const toneStyles: Record<ToastTone, { icon: typeof Info; iconClass: string; borderClass: string }> =
  {
    success: { icon: CircleCheck, iconClass: 'text-success', borderClass: 'border-s-success' },
    info: { icon: Info, iconClass: 'text-info', borderClass: 'border-s-info' },
    danger: {
      icon: TriangleAlert,
      iconClass: 'text-danger-ink',
      borderClass: 'border-s-danger-ink',
    },
    neutral: { icon: Bell, iconClass: 'text-text-muted', borderClass: 'border-s-border-strong' },
  };

/**
 * مزوّد التنبيهات — يُغلَّف حول التطبيق (بجانب `ThemeProvider` في `main.tsx`).
 * التنبيه يُعلن عبر `role="status"` و`aria-live="polite"`، ويغلق تلقائيًا
 * أو بزر إغلاق. تسمية زر الإغلاق من i18n (`common.dismiss`) ما لم
 * تُمرَّر صراحةً. الحركة تجيب على الظهور/الإزالة فقط.
 *
 * @example
 * ```tsx
 * <ToastProvider>
 *   <App />
 * </ToastProvider>
 *
 * const { toast } = useToast();
 * toast({ title: t('sites.saved'), tone: 'success' });
 * ```
 */
export function ToastProvider({
  children,
  dismissLabel,
}: {
  children: ReactNode;
  /** تسمية زر إغلاق التنبيه — الافتراضي من i18n (`common.dismiss`). */
  dismissLabel?: string | undefined;
}) {
  const { t } = useTranslation();
  const closeLabel = dismissLabel ?? t('common.dismiss');
  const [items, setItems] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<string, number>());
  const reduceMotion = useReducedMotion();

  const dismiss = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timers.current.delete(id);
    }
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const item: ToastItem = {
        id,
        title: options.title,
        description: options.description,
        tone: options.tone ?? 'neutral',
        durationMs: options.durationMs ?? 4000,
      };
      setItems((current) => [...current.slice(-3), item]);
      timers.current.set(
        id,
        window.setTimeout(() => dismiss(id), item.durationMs),
      );
      return id;
    },
    [dismiss],
  );

  const value = useMemo<ToastContextValue>(() => ({ toast, dismiss }), [toast, dismiss]);
  const duration = reduceMotion ? 0 : motionTokens.duration.base;

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-toast flex flex-col items-center gap-2 px-4"
      >
        <AnimatePresence>
          {items.map((item) => {
            const tone = toneStyles[item.tone];
            const Icon = tone.icon;
            return (
              <motion.div
                key={item.id}
                role="status"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration, ease: motionTokens.ease.entrance }}
                className={cn(
                  'pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-card border border-border bg-surface-raised p-4 text-text shadow-lg',
                  'border-s-4',
                  tone.borderClass,
                )}
              >
                <Icon className={cn('mt-0.5 size-5 shrink-0', tone.iconClass)} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  {item.title && <p className="font-bold">{item.title}</p>}
                  {item.description && <p className="text-sm text-text-soft">{item.description}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  aria-label={closeLabel}
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors duration-(--duration-base) hover:bg-bg-subtle hover:text-text"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

/**
 * خطاف التنبيهات — يرمي خطأً واضحًا إن استُخدم خارج `ToastProvider`.
 *
 * @example
 * ```tsx
 * const { toast } = useToast();
 * toast({ description: t('common.saved'), tone: 'success' });
 * ```
 */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (context === null) {
    throw new Error('useToast يجب أن يُستخدم داخل ToastProvider');
  }
  return context;
}
