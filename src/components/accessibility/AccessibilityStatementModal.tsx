'use client';

import { useEffect } from 'react';
import { Keyboard, ShieldCheck, X } from 'lucide-react';
import { useAccessibility } from '@/lib/accessibility/AccessibilityProvider';
import { useI18n } from '@/lib/i18n/I18nProvider';

export function AccessibilityStatementModal() {
  const { statementOpen, setStatementOpen } = useAccessibility();
  const { dict } = useI18n();

  useEffect(() => {
    if (!statementOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStatementOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setStatementOpen, statementOpen]);

  if (!statementOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => setStatementOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="a11y-statement-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl border border-cyan-400/35 bg-[#121629] p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-cyan-300" />
            <h2
              id="a11y-statement-title"
              className="font-display text-xl font-bold text-white"
            >
              {dict.a11y.statementTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setStatementOpen(false)}
            aria-label={dict.a11y.closeBtn}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          {dict.a11y.statementStandards}
        </p>

        <div className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            {dict.a11y.statementFeaturesTitle}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {dict.a11y.statementFeaturesList}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-4 space-y-2">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Keyboard className="h-4 w-4" />
            {dict.a11y.statementShortcutsTitle}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {dict.a11y.statementShortcutsList}
          </p>
        </div>
      </div>
    </div>
  );
}
