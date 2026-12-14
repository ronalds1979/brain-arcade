'use client';

import { CheckCircle2 } from 'lucide-react';
import { useAccessibility } from '@/lib/accessibility/AccessibilityProvider';
import {
  CVD_SAFE_TILE_PALETTE,
  STANDARD_TILE_PALETTE,
} from '@/lib/accessibility/color-contrast';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { AnswerDistributionItem } from '@/types/game';

export function ResultChart({ items }: { items: AnswerDistributionItem[] }) {
  const { prefs } = useAccessibility();
  const { dict, t } = useI18n();
  const maxCount = Math.max(1, ...items.map((item) => item.count));
  const palette = prefs.cvdSafePalette
    ? CVD_SAFE_TILE_PALETTE
    : STANDARD_TILE_PALETTE;

  return (
    <div className="rounded-3xl border border-white/10 bg-[#121629]/90 p-5 sm:p-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-end">
        {items.map((item, idx) => {
          const heightPercent = Math.max(14, Math.round((item.count / maxCount) * 100));
          const spec = palette[item.colorIndex % palette.length];
          const barBg = prefs.cvdSafePalette
            ? item.isCorrect
              ? '#0072b2'
              : '#e69f00'
            : spec.bgHex;

          return (
            <div
              key={item.key || idx}
              aria-label={t(dict.a11y.barVotesAria, {
                label: item.label,
                count: item.count,
                correctSuffix: item.isCorrect ? dict.a11y.barCorrectSuffix : '',
              })}
              className="flex flex-col items-center gap-2"
            >
              <div className="flex items-center gap-1.5 font-mono text-lg font-bold text-white">
                <span>{item.count}</span>
                {item.isCorrect && (
                  <CheckCircle2
                    className={`h-5 w-5 ${
                      prefs.cvdSafePalette ? 'text-sky-400' : 'text-emerald-400'
                    }`}
                  />
                )}
              </div>
              <div className="flex h-36 w-full items-end justify-center rounded-2xl bg-black/25 p-2">
                <div
                  className={`w-full rounded-xl border border-white/25 transition-all duration-500 ${
                    item.isCorrect
                      ? prefs.cvdSafePalette
                        ? 'ring-2 ring-sky-300'
                        : 'ring-2 ring-emerald-300/80'
                      : 'opacity-75'
                  }`}
                  style={{ height: `${heightPercent}%`, backgroundColor: barBg }}
                />
              </div>
              <p
                className={`text-center text-xs sm:text-sm font-semibold line-clamp-2 ${
                  item.isCorrect
                    ? prefs.cvdSafePalette
                      ? 'text-sky-300'
                      : 'text-emerald-300'
                    : 'text-slate-300'
                }`}
              >
                {item.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
