import type { Dict, Language, NamespaceDict } from './types';

/**
 * Every file in ./locales/*.ts exports a default NamespaceDict.
 * The file name becomes the namespace: locales/matches.ts -> t('matches.title').
 * New namespaces are picked up automatically.
 */
const modules = import.meta.glob<{ default: NamespaceDict }>('./locales/*.ts', { eager: true });

const dictionaries: Record<Language, Dict> = { fr: {}, en: {}, ar: {} };

for (const [path, mod] of Object.entries(modules)) {
  const ns = path.replace('./locales/', '').replace('.ts', '');
  (Object.keys(dictionaries) as Language[]).forEach((lang) => {
    dictionaries[lang][ns] = mod.default[lang] ?? {};
  });
}

function lookup(dict: Dict, key: string): string | undefined {
  const parts = key.split('.');
  let node: string | Dict | undefined = dict;
  for (const p of parts) {
    if (node && typeof node === 'object') node = node[p];
    else return undefined;
  }
  return typeof node === 'string' ? node : undefined;
}

export type TranslateVars = Record<string, string | number>;

export function translate(lang: Language, key: string, vars?: TranslateVars): string {
  let value = lookup(dictionaries[lang], key) ?? lookup(dictionaries.fr, key) ?? lookup(dictionaries.en, key);
  if (value === undefined) {
    if (import.meta.env.DEV) console.warn(`[i18n] missing key: ${key}`);
    value = key.split('.').pop() ?? key;
  }
  if (vars) {
    for (const [k, v] of Object.entries(vars)) value = value.replaceAll(`{${k}}`, String(v));
  }
  return value;
}

export { dictionaries };
