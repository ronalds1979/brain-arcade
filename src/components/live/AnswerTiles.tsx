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
import type { AnswerPayload, Question } from '@/types/game';

export const ARCADE_COLORS = [
  {
    bg: 'bg-[#ff3b5c] hover:bg-[#ff516e]',
    border: 'border-rose-300/30',
    ring: 'ring-rose-400',
    badge: 'bg-rose-950/50',
  },
  {
    bg: 'bg-[#2979ff] hover:bg-[#448aff]',
    border: 'border-blue-300/30',
    ring: 'ring-blue-300',
    badge: 'bg-blue-950/50',
  },
  {
    bg: 'bg-[#f5a600] hover:bg-[#ffb71c]',
    border: 'border-amber-200/40',
    ring: 'ring-amber-200',
    badge: 'bg-amber-950/40',
  },
  {
    bg: 'bg-[#00c864] hover:bg-[#05db70]',
    border: 'border-emerald-200/30',
    ring: 'ring-emerald-200',
    badge: 'bg-emerald-950/40',
  },
];

function ShapeGlyph({ index }: { index: number }) {
  const cls = 'h-6 w-6 shrink-0 text-white fill-white/90';
  switch (index % 4) {
    case 0:
      return <Triangle className={cls} />;
    case 1:
      return <Diamond className={cls} />;
    case 2:
      return <Circle className={cls} />;
    default:
      return <Square className={cls} />;
  }
}

interface AnswerTilesProps {
  question: Question;
  interactive?: boolean;
  disabled?: boolean;
  submittedPayload?: AnswerPayload | null;
  revealCorrect?: boolean;
  onSubmit?: (payload: AnswerPayload) => void;
}

export function AnswerTiles({
  question,
  interactive = false,
  disabled = false,
  submittedPayload = null,
  revealCorrect = false,
  onSubmit,
}: AnswerTilesProps) {
  const { dict, t } = useI18n();
  const initialPuzzleOrder = useMemo(
    () =>
      question.type === 'puzzle'
        ? getShuffledPuzzleOptions(question.options, question.id)
        : question.options,
    [question.id, question.options, question.type]
  );

  const [puzzleItems, setPuzzleItems] = useState(initialPuzzleOrder);
  const [typedText, setTypedText] = useState('');

  useEffect(() => {
    setPuzzleItems(initialPuzzleOrder);
    setTypedText('');
  }, [initialPuzzleOrder, question.id]);

  if (question.type === 'quiz' || question.type === 'true_false') {
    const selectedId = (submittedPayload as { optionId?: string } | null)?.optionId;
    const correctId = (question.correct_answer as { optionId?: string }).optionId;

    return (
      <div
        className={`grid gap-3 sm:gap-4 ${
          question.type === 'true_false'
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {question.options.map((opt, idx) => {
          const color = ARCADE_COLORS[opt.colorIndex ?? idx % 4];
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
              onClick={() => onSubmit?.({ optionId: opt.id })}
              className={`arcade-tile relative flex min-h-[76px] sm:min-h-[96px] items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-left text-white font-bold transition ${
                color.bg
              } ${color.border} ${
                isSelected ? 'ring-4 ring-white scale-[1.01]' : ''
              } ${dimmed ? 'opacity-45' : 'opacity-100'} ${
                !interactive ? 'cursor-default' : 'cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color.badge}`}>
                  <ShapeGlyph index={opt.colorIndex ?? idx} />
                </div>
                <span className="text-base sm:text-xl leading-snug break-words drop-shadow-sm">
                  {opt.label}
                </span>
              </div>
              {revealCorrect && isCorrect && (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-emerald-600 shadow">
                  <Check className="h-5 w-5 stroke-[3]" />
                </span>
              )}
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
            const color = ARCADE_COLORS[item.colorIndex ?? idx % 4];
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-white shadow-lg ${color.bg} ${color.border}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black/30 font-mono text-sm font-bold">
                    {idx + 1}
                  </span>
                  <span className="font-semibold text-base sm:text-lg break-words">
                    {item.label}
                  </span>
                </div>
                {interactive && !disabled && !revealCorrect && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label={t(dict.live.moveUpAria, { label: item.label })}
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/30 text-white transition hover:bg-black/45 disabled:opacity-30"
                    >
                      <ArrowUp className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === displayItems.length - 1}
                      aria-label={t(dict.live.moveDownAria, { label: item.label })}
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/30 text-white transition hover:bg-black/45 disabled:opacity-30"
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
            onClick={() =>
              onSubmit?.({ orderedIds: puzzleItems.map((item) => item.id) })
            }
            className="arcade-tile mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-4 text-lg font-bold text-white"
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
        className="arcade-tile flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-4 text-lg font-bold text-white disabled:opacity-40"
      >
        <Send className="h-5 w-5" />
        {dict.live.submitAnswer}
      </button>
    </form>
  );
}
