/**
 * نقطة الدخول الوحيدة للسمة: `@/shared/theme`.
 */
export { ThemeProvider, useTheme } from './ThemeProvider';
export {
  applyTheme,
  getStoredThemeMode,
  resolveTheme,
  themeInitScript,
  THEME_STORAGE_KEY,
} from './theme';
export type { ResolvedTheme, ThemeMode } from './theme';
