'use client';

import { useState } from 'react';
import { Eye } from 'lucide-react';
import { CVD_MATRICES } from '@/lib/accessibility/color-contrast';
import type { VisionSimulationMode } from '@/lib/accessibility/types';
import { useI18n } from '@/lib/i18n/I18nProvider';

interface VisionSimulationWrapperProps {
  children: React.ReactNode;
}

export function VisionSimulationWrapper({
  children,
}: VisionSimulationWrapperProps) {
  const { dict } = useI18n();
  const [mode, setMode] = useState<VisionSimulationMode>('normal');

  const MODES: Array<{ id: VisionSimulationMode; label: string }> = [
    { id: 'normal', label: dict.a11y.visionNormal },
    { id: 'protanopia', label: dict.a11y.visionProtanopia },
    { id: 'deuteranopia', label: dict.a11y.visionDeuteranopia },
    { id: 'tritanopia', label: dict.a11y.visionTritanopia },
    { id: 'grayscale', label: dict.a11y.visionGrayscale },
    { id: 'low_vision', label: dict.a11y.visionLowVision },
  ];

  const filterStyle =
    mode === 'normal'
      ? undefined
      : mode === 'low_vision'
      ? { filter: 'blur(1.4px) contrast(0.85)' }
      : { filter: `url(#vision-sim-${mode})` };

  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-[#090b14]/70 p-4">
      {/* Hidden SVG ColorMatrix filters matching Inclusive Bible's CVD matrices */}
      <svg className="sr-only" aria-hidden="true" width="0" height="0">
        <defs>
          {(
            ['protanopia', 'deuteranopia', 'tritanopia', 'grayscale'] as const
          ).map((key) => (
            <filter id={`vision-sim-${key}`} key={key}>
              <feColorMatrix type="matrix" values={CVD_MATRICES[key].join(' ')} />
            </filter>
          ))}
        </defs>
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
          <Eye className="h-4 w-4" />
          {dict.a11y.visionPreviewTitle}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                mode === m.id
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div style={filterStyle}>{children}</div>
    </div>
  );
}
