export type Locale = 'en-US' | 'es-ES' | 'pt-BR';

export interface LocaleMeta {
  code: Locale;
  shortLabel: string;
  label: string;
}

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  { code: 'en-US', shortLabel: 'EN', label: 'English (US)' },
  { code: 'es-ES', shortLabel: 'ES', label: 'Español (España)' },
  { code: 'pt-BR', shortLabel: 'PT', label: 'Português (Brasil)' },
];
