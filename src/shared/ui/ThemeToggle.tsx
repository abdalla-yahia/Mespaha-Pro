import { motion } from 'motion/react';
import { Moon, Sun } from '@/shared/icons';
import { useTheme } from '@/shared/theme';
import { Button } from './Button';

/**
 * زر تبديل السمة (فاتح ⇄ داكن) — يستخدم `useTheme` و`Button` فقط.
 * التسميات من i18n عبر الخصائص؛ لا نصوص مكتوبة هنا.
 * وضع `system` يُضبط من الإعدادات عبر `setMode`، لا من هذا الزر.
 *
 * @example
 * ```tsx
 * <ThemeToggle labelToDark={t('theme.toDark')} labelToLight={t('theme.toLight')} />
 * ```
 */
export function ThemeToggle({
  labelToDark,
  labelToLight,
  className,
}: {
  /** تسمية الزر عندما تكون السمة فاتحة (سينتقل للداكن). */
  labelToDark: string;
  /** تسمية الزر عندما تكون السمة داكنة (سينتقل للفاتح). */
  labelToLight: string;
  /** أصناف إضافية على الزر (مثلًا ألوان الترويسة الداكنة). */
  className?: string | undefined;
}) {
  const { resolved, toggle } = useTheme();
  const isDark = resolved === 'dark';

  return (
    <Button
      variant="ghost"
      size="md"
      className={className}
      onClick={toggle}
      aria-label={isDark ? labelToLight : labelToDark}
      aria-pressed={isDark}
    >
      <motion.span
        key={resolved}
        initial={{ opacity: 0, rotate: -90 }}
        animate={{ opacity: 1, rotate: 0 }}
        transition={{ duration: 0.2 }}
        className="inline-flex"
      >
        {isDark ? (
          <Sun className="size-5" aria-hidden="true" />
        ) : (
          <Moon className="size-5" aria-hidden="true" />
        )}
      </motion.span>
    </Button>
  );
}
