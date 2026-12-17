import { format, formatDistanceToNow, isToday, isTomorrow, parseISO } from 'date-fns';
import { ar, enUS, fr } from 'date-fns/locale';
import type { Language } from '@/i18n/types';

const locales = { fr, en: enUS, ar };

export function toDate(value: string | Date): Date {
  return typeof value === 'string' ? parseISO(value) : value;
}

export function formatDate(value: string | Date, lang: Language, pattern = 'PP'): string {
  try {
    return format(toDate(value), pattern, { locale: locales[lang] });
  } catch {
    return String(value);
  }
}

export function formatRelative(value: string | Date, lang: Language): string {
  try {
    return formatDistanceToNow(toDate(value), { addSuffix: true, locale: locales[lang] });
  } catch {
    return String(value);
  }
}

export function formatDayLabel(value: string | Date, lang: Language): string {
  const d = toDate(value);
  const labels = {
    fr: { today: "Aujourd'hui", tomorrow: 'Demain' },
    en: { today: 'Today', tomorrow: 'Tomorrow' },
    ar: { today: 'اليوم', tomorrow: 'غدًا' },
  } as const;
  if (isToday(d)) return labels[lang].today;
  if (isTomorrow(d)) return labels[lang].tomorrow;
  return formatDate(d, lang, 'EEE d MMM');
}

export function formatTime(value: string | Date, lang: Language): string {
  return formatDate(value, lang, 'HH:mm');
}

export function formatHour(hour: number): string {
  return `${String(hour % 24).padStart(2, '0')}:00`;
}

export function formatPrice(amount: number, lang: Language = 'fr'): string {
  const n = Number.isInteger(amount) ? amount.toString() : amount.toFixed(1);
  return lang === 'ar' ? `${n} د.ت` : `${n} TND`;
}

export function dateKey(value: Date): string {
  return format(value, 'yyyy-MM-dd');
}

export const locale = locales;
