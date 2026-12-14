import { enUS, type TranslationDictionary } from './dictionaries/en-US';
import { esES } from './dictionaries/es-ES';
import { ptBR } from './dictionaries/pt-BR';
import type { Locale } from './types';

export const dictionaries: Record<Locale, TranslationDictionary> = {
  'en-US': enUS,
  'es-ES': esES,
  'pt-BR': ptBR,
};

export function detectInitialLocale(browserLang?: string): Locale {
  if (!browserLang) return 'en-US';
  const normalized = browserLang.toLowerCase();
  if (normalized.startsWith('es')) return 'es-ES';
  if (normalized.startsWith('pt')) return 'pt-BR';
  return 'en-US';
}

export function interpolate(
  template: string,
  params?: Record<string, string | number>
): string {
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) => {
    const value = params[key];
    return value === undefined ? match : String(value);
  });
}
