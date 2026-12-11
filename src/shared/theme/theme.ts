/**
 * السمة (فاتح / داكن / نظام) — المنطق الخالص بلا React.
 *
 * - الافتراضي: `light` (النظام المعتمد ورقي فاتح؛ لا يُفتح التطبيق
 *   داكنًا على جهاز داكن النظام لمجرد `prefers-color-scheme`).
 *   وضع `system` يبقى خيارًا محفوظًا فقط لمن اختاره صراحةً عبر
 *   `setMode`، لا افتراضيًا.
 * - تجاوز المستخدم يُحفظ في `localStorage` تحت `mespaha-theme`.
 * - التبديل يتم عبر سمة `data-theme` على `<html>` فتتبدّل كل
 *   متغيرات `tokens.css` دفعة واحدة؛ لا مكوّن يعرف أي سمة هو فيها.
 * - لمنع وميض السمة الخاطئة عند أول رسم: `themeInitScript` يُحقن
 *   كسكربت مضمّن في `<head>` في `index.html` قبل أي CSS/JS.
 */

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'mespaha-theme';

/** يقرأ اختيار المستخدم المحفوظ، أو `light` إن لم يوجد. */
export function getStoredThemeMode(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // التخزين غير متاح (وضع خاص) — نعود للفاتح دون كسر.
  }
  return 'light';
}

/** يحلّ الوضع إلى سمة فعلية حسب تفضيل النظام الحالي. */
export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode !== 'system') return mode;
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** يطبّق السمة على الجذر (ويحفظ الاختيار عند الطلب). */
export function applyTheme(mode: ThemeMode, persist = true): ResolvedTheme {
  const resolved = resolveTheme(mode);
  document.documentElement.setAttribute('data-theme', resolved);
  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // تجاهل — السمة طُبّقت على الصفحة الحالية على أي حال.
    }
  }
  return resolved;
}

/**
 * سكربت مضمّن يُحقن في `<head>` قبل أي ملف آخر، فيضبط `data-theme`
 * قبل أول رسم فلا يومض الفاتح في وجه مستخدم داكن (أو العكس).
 * يُبنى من نفس المفتاح والمنطق أعلاه — لا قيمة مكررة هنا.
 */
export const themeInitScript = `(function(){try{var k='${THEME_STORAGE_KEY}';var m=localStorage.getItem(k)||'light';var d=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.setAttribute('data-theme',d?'dark':'light');}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;
