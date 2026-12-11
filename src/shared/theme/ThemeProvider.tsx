import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  applyTheme,
  getStoredThemeMode,
  resolveTheme,
  type ResolvedTheme,
  type ThemeMode,
} from './theme';

type ThemeContextValue = {
  /** اختيار المستخدم (light/dark/system). */
  mode: ThemeMode;
  /** السمة الفعلية بعد حلّ `system`. */
  resolved: ResolvedTheme;
  /** يبدّل الوضع ويحفظه. */
  setMode: (mode: ThemeMode) => void;
  /** يقلب بين الفاتح والداكن مباشرة. */
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * مزوّد السمة — يُغلَّف حول التطبيق كاملًا في `main.tsx`.
 * يطبّق `data-theme` على الجذر، ويستمع لتغيّر تفضيل النظام
 * عندما يكون الوضع `system`.
 *
 * @example
 * ```tsx
 * <ThemeProvider>
 *   <App />
 * </ThemeProvider>
 * ```
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() => getStoredThemeMode());
  const [resolved, setResolved] = useState<ResolvedTheme>(() => resolveTheme(getStoredThemeMode()));

  // مزامنة مع النظام الخارجي (سمة الجذر + التخزين) — بلا setState هنا.
  useEffect(() => {
    applyTheme(mode);
  }, [mode]);

  useEffect(() => {
    if (mode !== 'system') return undefined;
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setResolved(resolveTheme('system'));
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [mode]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    setResolved(resolveTheme(next));
  }, []);

  const toggle = useCallback(() => {
    const next: ThemeMode = resolved === 'dark' ? 'light' : 'dark';
    setModeState(next);
    setResolved(next);
  }, [resolved]);

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, resolved, setMode, toggle }),
    [mode, resolved, setMode, toggle],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * خطاف السمة — يرمي خطأً واضحًا إن استُخدم خارج `ThemeProvider`.
 *
 * @example
 * ```tsx
 * const { resolved, toggle } = useTheme();
 * ```
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error('useTheme يجب أن يُستخدم داخل ThemeProvider');
  }
  return context;
}
