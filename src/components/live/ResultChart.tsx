'use client';

import { CheckCircle2 } from 'lucide-react';
import type { AnswerDistributionItem } from '@/types/game';

const BAR_COLORS = [
  'from-rose-500 to-rose-600 border-rose-400/50',
  'from-blue-500 to-blue-600 border-blue-400/50',
  'from-amber-400 to-amber-500 border-amber-300/50',
  'from-emerald-400 to-emerald-600 border-emerald-300/50',
];

export function ResultChart({ items }: { items: AnswerDistributionItem[] }) {
  const maxCount = Math.max(1, ...items.map((item) => item.count));

  return (
    <div className="rounded-3xl border border-white/10 bg-[#121629]/90 p-5 sm:p-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-end">
        {items.map((item, idx) => {
          const heightPercent = Math.max(14, Math.round((item.count / maxCount) * 100));
          const barStyle = BAR_COLORS[item.colorIndex % 4];
          return (
            <div key={item.key || idx} className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-1.5 font-mono text-lg font-bold text-white">
                <span>{item.count}</span>
                {item.isCorrect && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                )}
              </div>
              <div className="flex h-36 w-full items-end justify-center rounded-2xl bg-black/25 p-2">
                <div
                  className={`w-full rounded-xl border bg-gradient-to-t transition-all duration-500 ${barStyle} ${
                    item.isCorrect ? 'ring-2 ring-emerald-300/80' : 'opacity-75'
                  }`}
                  style={{ height: `${heightPercent}%` }}
                />
              </div>
              <p
                className={`text-center text-xs sm:text-sm font-semibold line-clamp-2 ${
                  item.isCorrect ? 'text-emerald-300' : 'text-slate-300'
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
