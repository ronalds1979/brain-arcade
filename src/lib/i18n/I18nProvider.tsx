'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { detectInitialLocale, dictionaries, interpolate } from './index';
import type { TranslationDictionary } from './dictionaries/en-US';
import type { Locale } from './types';

const LOCALE_STORAGE_KEY = 'brain-arcade-locale';

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  dict: TranslationDictionary;
  t: (template: string, params?: Record<string, string | number>) => string;
  formatNumber: (value: number) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'en-US',
  setLocale: () => undefined,
  dict: dictionaries['en-US'],
  t: interpolate,
  formatNumber: (value: number) => value.toLocaleString('en-US'),
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  // Start with en-US on initial render to keep SSR and client hydration identical
  const [locale, setLocaleState] = useState<Locale>('en-US');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'en-US' || saved === 'es-ES' || saved === 'pt-BR') {
      setLocaleState(saved);
      document.documentElement.lang = saved;
      return;
    }
    const detected = detectInitialLocale(navigator.language);
    setLocaleState(detected);
    document.documentElement.lang = detected;
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      document.documentElement.lang = next;
    }
  }, []);

  const value = useMemo<I18nContextValue>(() => {
    const dict = dictionaries[locale];
    return {
      locale,
      setLocale,
      dict,
      t: interpolate,
      formatNumber: (n: number) => n.toLocaleString(locale),
    };
  }, [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
