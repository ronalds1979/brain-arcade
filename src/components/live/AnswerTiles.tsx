'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Circle,
  Diamond,
  Send,
  Square,
  Triangle,
} from 'lucide-react';
import { getShuffledPuzzleOptions } from '@/lib/game/pin';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useAccessibility } from '@/lib/accessibility/AccessibilityProvider';
import {
  CVD_SAFE_TILE_PALETTE,
  STANDARD_TILE_PALETTE,
} from '@/lib/accessibility/color-contrast';
import { triggerHaptic } from '@/lib/accessibility/haptics';
import type { AnswerPayload, Question } from '@/types/game';

const LETTERS = ['A', 'B', 'C', 'D'];

function ShapeGlyph({ index, textHex }: { index: number; textHex: string }) {
  const cls = 'h-5 w-5 shrink-0';
  const style = { color: textHex, fill: textHex };
  switch (index % 4) {
    case 0:
      return <Triangle className={cls} style={style} />;
    case 1:
      return <Diamond className={cls} style={style} />;
    case 2:
      return <Circle className={cls} style={style} />;
    default:
      return <Square className={cls} style={style} />;
  }
}

interface AnswerTilesProps {
  question: Question;
  interactive?: boolean;
  disabled?: boolean;
  submittedPayload?: AnswerPayload | null;
  revealCorrect?: boolean;
  puzzleSeed?: string;
  onSubmit?: (payload: AnswerPayload) => void;
}

export function AnswerTiles({
  question,
  interactive = false,
  disabled = false,
  submittedPayload = null,
  revealCorrect = false,
  puzzleSeed,
  onSubmit,
}: AnswerTilesProps) {
  const { dict, t } = useI18n();
  const { prefs } = useAccessibility();

  const palette = prefs.cvdSafePalette
    ? CVD_SAFE_TILE_PALETTE
    : STANDARD_TILE_PALETTE;

  const initialPuzzleOrder = useMemo(
    () =>
      question.type === 'puzzle'
        ? getShuffledPuzzleOptions(question.options, puzzleSeed ?? question.id)
        : question.options,
    [puzzleSeed, question.id, question.options, question.type]
  );

  const [puzzleItems, setPuzzleItems] = useState(initialPuzzleOrder);
  const [typedText, setTypedText] = useState('');

  useEffect(() => {
    setPuzzleItems(initialPuzzleOrder);
    setTypedText('');
  }, [initialPuzzleOrder, question.id]);

  // 1-4 & T/F keyboard shortcuts for live play (ignoring when typing in inputs)
  useEffect(() => {
    if (!interactive || disabled || !onSubmit) return;
    if (question.type !== 'quiz' && question.type !== 'true_false') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      let pickIndex = -1;
      if (['1', '2', '3', '4'].includes(key)) {
        pickIndex = Number(key) - 1;
      } else if (question.type === 'true_false') {
        if (key === 't' || key === 'v') pickIndex = 0;
        if (key === 'f') pickIndex = 1;
      }

      if (pickIndex >= 0 && pickIndex < question.options.length) {
        e.preventDefault();
        triggerHaptic('tap', prefs.hapticsEnabled);
        onSubmit({ optionId: question.options[pickIndex].id });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    disabled,
    interactive,
    onSubmit,
    prefs.hapticsEnabled,
    question.options,
    question.type,
  ]);

  if (question.type === 'quiz' || question.type === 'true_false') {
    const selectedId = (submittedPayload as { optionId?: string } | null)?.optionId;
    const correctId = (question.correct_answer as { optionId?: string }).optionId;

    return (
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
        {question.options.map((opt, idx) => {
          const color = palette[(opt.colorIndex ?? idx) % palette.length];
          const isSelected = selectedId === opt.id;
          const isCorrect = correctId === opt.id;
          const dimmed =
            (revealCorrect && !isCorrect) ||
            (!revealCorrect && Boolean(selectedId) && !isSelected);

          return (
            <button
              key={opt.id}
              type="button"
              disabled={!interactive || disabled}
              aria-pressed={isSelected}
              onClick={() => {
                triggerHaptic('tap', prefs.hapticsEnabled);
                onSubmit?.({ optionId: opt.id });
              }}
              style={{
                backgroundColor: color.bgHex,
                color: color.textHex,
              }}
              className={`arcade-tile relative flex min-h-[76px] sm:min-h-[96px] items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-left font-bold transition ${
                color.borderClass
              } ${isSelected ? 'ring-4 ring-white scale-[1.01]' : ''} ${
                dimmed ? 'opacity-45' : 'opacity-100'
              } ${!interactive ? 'cursor-default' : 'cursor-pointer hover:brightness-110'}`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl px-2 ${color.badgeClass}`}
                >
                  <ShapeGlyph index={opt.colorIndex ?? idx} textHex={color.textHex} />
                  <span className="font-mono text-xs font-extrabold">
                    {LETTERS[idx % 4]}
                  </span>
                </div>
                <span className="text-base sm:text-xl leading-snug break-words">
                  {opt.label}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {interactive && !disabled && prefs.keyboardHints && (
                  <kbd
                    className={`hidden sm:inline-flex h-7 min-w-[28px] items-center justify-center rounded-lg border border-current/25 px-1.5 font-mono text-xs font-bold ${color.badgeClass}`}
                  >
                    {idx + 1}
                  </kbd>
                )}
                {revealCorrect && isCorrect && (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-emerald-700 shadow">
                    <Check className="h-5 w-5 stroke-[3]" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  if (question.type === 'puzzle') {
    const moveItem = (index: number, delta: -1 | 1) => {
      const target = index + delta;
      if (target < 0 || target >= puzzleItems.length) return;
      triggerHaptic('tap', prefs.hapticsEnabled);
      const next = [...puzzleItems];
      [next[index], next[target]] = [next[target], next[index]];
      setPuzzleItems(next);
    };

    const correctOrderIds =
      (question.correct_answer as { orderedIds?: string[] }).orderedIds ?? [];
    const displayItems = revealCorrect
      ? correctOrderIds
          .map((id) => question.options.find((o) => o.id === id))
          .filter((x): x is NonNullable<typeof x> => Boolean(x))
      : puzzleItems;

    return (
      <div className="space-y-3">
        <div className="space-y-2.5">
          {displayItems.map((item, idx) => {
            const color = palette[(item.colorIndex ?? idx) % palette.length];
            return (
              <div
                key={item.id}
                style={{
                  backgroundColor: color.bgHex,
                  color: color.textHex,
                }}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 shadow-lg ${color.borderClass}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-bold ${color.badgeClass}`}
                  >
                    {idx + 1}
                  </span>
                  <span className="font-semibold text-base sm:text-lg break-words">
                    {item.label}
                  </span>
                </div>
                {interactive && !disabled && !revealCorrect && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label={t(dict.live.moveUpAria, { label: item.label })}
                      className={`flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl transition disabled:opacity-30 ${color.badgeClass}`}
                    >
                      <ArrowUp className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === displayItems.length - 1}
                      aria-label={t(dict.live.moveDownAria, { label: item.label })}
                      className={`flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl transition disabled:opacity-30 ${color.badgeClass}`}
                    >
                      <ArrowDown className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {interactive && !disabled && !revealCorrect && (
          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap', prefs.hapticsEnabled);
              onSubmit?.({ orderedIds: puzzleItems.map((item) => item.id) });
            }}
            className="arcade-tile mt-2 flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-4 text-lg font-bold text-white"
          >
            <Send className="h-5 w-5" />
            {dict.live.lockInSequence}
          </button>
        )}
      </div>
    );
  }

  // type_answer
  const accepted =
    (question.correct_answer as { acceptedAnswers?: string[] }).acceptedAnswers ?? [];

  if (!interactive) {
    return (
      <div className="rounded-2xl border border-cyan-400/30 bg-[#121629]/80 p-6 text-center">
        <p className="text-sm uppercase tracking-wider text-cyan-300 font-semibold mb-2">
          {dict.live.typeAnswerMode}
        </p>
        {revealCorrect ? (
          <div className="inline-flex flex-wrap items-center justify-center gap-2">
            {accepted.map((ans) => (
              <span
                key={ans}
                className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-4 py-2 font-display text-xl font-bold text-emerald-300"
              >
                {ans}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-slate-300 text-base">
            {dict.live.playersTyping}
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!typedText.trim() || disabled) return;
        triggerHaptic('tap', prefs.hapticsEnabled);
        onSubmit?.({ text: typedText });
      }}
      className="space-y-3"
    >
      <input
        type="text"
        value={typedText}
        onChange={(e) => setTypedText(e.target.value)}
        disabled={disabled}
        placeholder={dict.live.typePlaceholder}
        autoComplete="off"
        className="w-full rounded-2xl border-2 border-cyan-400/40 bg-[#121629] px-5 py-4 text-lg font-semibold text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={disabled || !typedText.trim()}
        className="arcade-tile flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-4 text-lg font-bold text-white disabled:opacity-40"
      >
        <Send className="h-5 w-5" />
        {dict.live.submitAnswer}
      </button>
    </form>
  );
}
