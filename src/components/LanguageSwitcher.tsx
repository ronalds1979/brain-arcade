'use client';

import { Globe } from 'lucide-react';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { SUPPORTED_LOCALES, type Locale } from '@/lib/i18n/types';

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, dict } = useI18n();

  return (
    <div className="relative inline-flex items-center">
      <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-cyan-300" />
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        aria-label={dict.common.switchLanguage}
        className={`appearance-none rounded-xl border border-white/15 bg-[#121629] pl-8 pr-6 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/50 focus:border-cyan-400 focus:outline-none cursor-pointer ${
          compact ? 'max-w-[82px]' : ''
        }`}
      >
        {SUPPORTED_LOCALES.map((item) => (
          <option key={item.code} value={item.code} className="bg-[#090b14] text-white">
            {compact ? item.shortLabel : `${item.shortLabel} · ${item.label}`}
          </option>
        ))}
      </select>
    </div>
  );
}
