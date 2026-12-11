/**
 * Minimal module-local translator — same pattern as the audio/radio modules.
 * The app shell owns the global i18n setup; until it wires these modules in,
 * each module resolves its own `i18n/ar.json` / `en.json` through this
 * helper so no user-facing string is ever hard-coded in a component.
 * Keys use dot paths, e.g. `tasbih.title`. `{name}` placeholders are
 * replaced from the `vars` object.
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
