'use client';

import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { useI18n } from '@/lib/i18n/I18nProvider';

export function ModeBanner() {
  const [dismissed, setDismissed] = useState(false);
  const { dict } = useI18n();
  if (isSupabaseConfigured() || dismissed) return null;

  return (
    <div className="border-b border-amber-400/20 bg-amber-500/10 px-4 py-2 text-xs sm:text-sm text-amber-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            <strong>{dict.modeBanner.strongLabel}</strong> {dict.modeBanner.bodyBefore}{' '}
            <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[11px] text-amber-100">
              .env.local
            </code>{' '}
            {dict.modeBanner.bodyAfter}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={dict.modeBanner.dismiss}
          className="rounded-lg p-1 text-amber-300 hover:bg-amber-400/15"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
