export type Language = 'fr' | 'en' | 'ar';
export const LANGUAGES: { code: Language; label: string; flag: string }[] = [
  { code: 'fr', label: 'Français', flag: 'FR' },
  { code: 'en', label: 'English', flag: 'EN' },
  { code: 'ar', label: 'العربية', flag: 'ع' },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Dict = { [key: string]: string | Dict };
export type NamespaceDict = Record<Language, Dict>;
