'use client';

import { useEffect } from 'react';
import {
  Accessibility,
  FileText,
  Minus,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { useAccessibility } from '@/lib/accessibility/AccessibilityProvider';
import { triggerHaptic } from '@/lib/accessibility/haptics';
import type { TextScale, TtsRate } from '@/lib/accessibility/types';
import { useI18n } from '@/lib/i18n/I18nProvider';

const TEXT_SCALES: TextScale[] = [100, 125, 150];
const TTS_RATES: TtsRate[] = [0.8, 1, 1.15, 1.25];

export function AccessibilityDrawer() {
  const {
    prefs,
    updatePref,
    resetPrefs,
    drawerOpen,
    setDrawerOpen,
    setStatementOpen,
  } = useAccessibility();
  const { dict, t } = useI18n();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;

  const scaleIdx = TEXT_SCALES.indexOf(prefs.textScale);
  const rateIdx = TTS_RATES.indexOf(prefs.ttsRate);

  const renderToggle = (
    title: string,
    desc: string,
    checked: boolean,
    onToggle: () => void
  ) => (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#090b14]/80 p-3.5">
      <div className="min-w-0">
        <p className="text-sm font-bold text-white">{title}</p>
        <p className="text-xs text-slate-400 leading-snug mt-0.5">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => {
          triggerHaptic('tap', prefs.hapticsEnabled);
          onToggle();
        }}
        className={`relative inline-flex h-12 w-16 shrink-0 items-center rounded-full border p-1 transition ${
          checked
            ? 'border-cyan-300 bg-cyan-500 justify-end'
            : 'border-white/20 bg-white/10 justify-start'
        }`}
      >
        <span className="h-9 w-9 rounded-full bg-white shadow" />
      </button>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      onClick={() => setDrawerOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="a11y-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#121629] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300">
              <Accessibility className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="a11y-drawer-title"
                className="font-display text-lg font-bold text-white"
              >
                {dict.a11y.drawerTitle}
              </h2>
              <p className="text-xs text-slate-400">{dict.a11y.drawerSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label={dict.a11y.closeBtn}
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {renderToggle(
            dict.a11y.highContrastTitle,
            dict.a11y.highContrastDesc,
            prefs.highContrast,
            () => updatePref('highContrast', !prefs.highContrast)
          )}

          {renderToggle(
            dict.a11y.cvdPaletteTitle,
            dict.a11y.cvdPaletteDesc,
            prefs.cvdSafePalette,
            () => updatePref('cvdSafePalette', !prefs.cvdSafePalette)
          )}

          {renderToggle(
            dict.a11y.dyslexiaTitle,
            dict.a11y.dyslexiaDesc,
            prefs.dyslexiaFriendly,
            () => updatePref('dyslexiaFriendly', !prefs.dyslexiaFriendly)
          )}

          {/* Text Scale 48x48 Steppers */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#090b14]/80 p-3.5">
            <p className="text-sm font-bold text-white">
              {t(dict.a11y.textScaleLabel, { scale: prefs.textScale })}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={scaleIdx <= 0}
                aria-label={dict.a11y.decreaseTextScaleAria}
                onClick={() =>
                  scaleIdx > 0 && updatePref('textScale', TEXT_SCALES[scaleIdx - 1])
                }
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/10 disabled:opacity-35"
              >
                <Minus className="h-5 w-5" />
              </button>
              <button
                type="button"
                disabled={scaleIdx >= TEXT_SCALES.length - 1}
                aria-label={dict.a11y.increaseTextScaleAria}
                onClick={() =>
                  scaleIdx < TEXT_SCALES.length - 1 &&
                  updatePref('textScale', TEXT_SCALES[scaleIdx + 1])
                }
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/10 disabled:opacity-35"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          {renderToggle(
            dict.a11y.reducedMotionTitle,
            dict.a11y.reducedMotionDesc,
            prefs.reducedMotion,
            () => updatePref('reducedMotion', !prefs.reducedMotion)
          )}

          {renderToggle(
            dict.a11y.autoReadTitle,
            dict.a11y.autoReadDesc,
            prefs.autoReadAloud,
            () => updatePref('autoReadAloud', !prefs.autoReadAloud)
          )}

          {/* TTS Rate 48x48 Steppers */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#090b14]/80 p-3.5">
            <p className="text-sm font-bold text-white">
              {t(dict.a11y.ttsRateLabel, { rate: prefs.ttsRate })}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={rateIdx <= 0}
                aria-label={dict.a11y.decreaseTtsRateAria}
                onClick={() =>
                  rateIdx > 0 && updatePref('ttsRate', TTS_RATES[rateIdx - 1])
                }
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/10 disabled:opacity-35"
              >
                <Minus className="h-5 w-5" />
              </button>
              <button
                type="button"
                disabled={rateIdx >= TTS_RATES.length - 1}
                aria-label={dict.a11y.increaseTtsRateAria}
                onClick={() =>
                  rateIdx < TTS_RATES.length - 1 &&
                  updatePref('ttsRate', TTS_RATES[rateIdx + 1])
                }
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/10 disabled:opacity-35"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          {renderToggle(
            dict.a11y.hapticsTitle,
            dict.a11y.hapticsDesc,
            prefs.hapticsEnabled,
            () => updatePref('hapticsEnabled', !prefs.hapticsEnabled)
          )}

          {renderToggle(
            dict.a11y.keyboardHintsTitle,
            dict.a11y.keyboardHintsDesc,
            prefs.keyboardHints,
            () => updatePref('keyboardHints', !prefs.keyboardHints)
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-white/10 p-4 space-y-2.5 bg-[#090b14]/60">
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              setStatementOpen(true);
            }}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-4 py-2.5 text-sm font-bold text-cyan-200 hover:bg-cyan-500/25"
          >
            <FileText className="h-4 w-4" />
            {dict.a11y.statementBtn}
          </button>

          <button
            type="button"
            onClick={resetPrefs}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            {dict.a11y.resetDefaultsBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
