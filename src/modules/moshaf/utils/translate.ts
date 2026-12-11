/**
 * مترجم محلي مصغّر — نفس النمط المعتمد في وحدات audio/radio/tasbih.
 * واجهة التطبيق العامة تملك إعداد i18n العام؛ وحتى تُربَط هذه الوحدة به،
 * تحلّ كل وحدة ملفي `i18n/ar.json` و`en.json` الخاصين بها عبر هذا المساعد،
 * فلا يظهر أي نص للمستخدم hard-coded في مكوّن. المفاتيح مسارات نقطية
 * مثل `moshaf.title`، وعناصر `{name}` تُستبدل من `vars`.
 */
export type Locale = 'ar' | 'en';
export type LocaleDict = Record<string, unknown>;

export function createTranslator(dict: LocaleDict) {
  return function t(key: string, vars?: Record<string, string | number>): string {
    let node: unknown = dict;
    for (const part of key.split('.')) {
      if (typeof node !== 'object' || node === null) return key;
      node = (node as Record<string, unknown>)[part];
    }
    if (typeof node !== 'string') return key;
    if (!vars) return node;
    return Object.entries(vars).reduce(
      (text, [name, value]) => text.replace(`{${name}}`, String(value)),
      node,
    );
  };
}
