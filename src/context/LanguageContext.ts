import { useCallback, useEffect, useMemo } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { translate, type TranslateVars } from '@/i18n';
import type { Language } from '@/i18n/types';

interface LanguageState {
  lang: Language;
  setLang: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      lang: 'fr',
      setLang: (lang) => set({ lang }),
    }),
    { name: 'playmatch.lang' },
  ),
);

/** Keeps <html lang/dir> in sync with the selected language. Mount once at the root. */
export function useDocumentDirection() {
  const lang = useLanguageStore((s) => s.lang);
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);
}

/** Main i18n hook: const { t, lang, dir, setLang } = useT(); */
export function useT() {
  const lang = useLanguageStore((s) => s.lang);
  const setLang = useLanguageStore((s) => s.setLang);
  const t = useCallback((key: string, vars?: TranslateVars) => translate(lang, key, vars), [lang]);
  return useMemo(
    () => ({ t, lang, setLang, dir: (lang === 'ar' ? 'rtl' : 'ltr') as 'rtl' | 'ltr', isRTL: lang === 'ar' }),
    [t, lang, setLang],
  );
}
