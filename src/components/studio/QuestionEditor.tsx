'use client';

import { Check, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { Question, QuestionType } from '@/types/game';

interface QuestionEditorProps {
  question: Question;
  onChange: (updated: Question) => void;
}

const TIME_OPTIONS = [10, 15, 20, 30, 60];

export function QuestionEditor({ question, onChange }: QuestionEditorProps) {
  const { dict, t } = useI18n();

  const QUESTION_TYPES: Array<{ value: QuestionType; label: string }> = [
    { value: 'quiz', label: dict.questionTypes.quiz },
    { value: 'true_false', label: dict.questionTypes.true_false },
    { value: 'puzzle', label: dict.questionTypes.puzzle },
    { value: 'type_answer', label: dict.questionTypes.type_answer },
  ];

  const handleTypeChange = (nextType: QuestionType) => {
    if (nextType === question.type) return;

    if (nextType === 'true_false') {
      onChange({
        ...question,
        type: 'true_false',
        options: [
          { id: 'true', label: dict.questionEditor.trueLabel, colorIndex: 1 },
          { id: 'false', label: dict.questionEditor.falseLabel, colorIndex: 0 },
        ],
        correct_answer: { optionId: 'true' },
      });
      return;
    }

    if (nextType === 'puzzle') {
      const items = [
        { id: 'step-1', label: dict.questionEditor.firstItem, colorIndex: 0 },
        { id: 'step-2', label: dict.questionEditor.secondItem, colorIndex: 1 },
        { id: 'step-3', label: dict.questionEditor.thirdItem, colorIndex: 2 },
      ];
      onChange({
        ...question,
        type: 'puzzle',
        time_limit: Math.max(20, question.time_limit),
        options: items,
        correct_answer: { orderedIds: items.map((i) => i.id) },
      });
      return;
    }

    if (nextType === 'type_answer') {
      onChange({
        ...question,
        type: 'type_answer',
        options: [],
        correct_answer: { acceptedAnswers: [''], caseSensitive: false },
      });
      return;
    }

    const opts = [
      { id: 'a', label: t(dict.questionEditor.optionPrefix, { index: 'A' }), colorIndex: 0 },
      { id: 'b', label: t(dict.questionEditor.optionPrefix, { index: 'B' }), colorIndex: 1 },
      { id: 'c', label: t(dict.questionEditor.optionPrefix, { index: 'C' }), colorIndex: 2 },
      { id: 'd', label: t(dict.questionEditor.optionPrefix, { index: 'D' }), colorIndex: 3 },
    ];
    onChange({
      ...question,
      type: 'quiz',
      options: opts,
      correct_answer: { optionId: 'a' },
    });
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-[#121629]/95 p-5 sm:p-7 space-y-6 shadow-2xl">
      {/* Top Controls: Type, Timer, Multiplier */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="qe-mode" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            {dict.questionEditor.questionModeLabel}
          </label>
          <select
            id="qe-mode"
            value={question.type}
            onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
            className="w-full rounded-xl border border-white/15 bg-[#090b14] px-3.5 py-2.5 text-sm font-semibold text-white focus:border-violet-400 focus:outline-none"
          >
            {QUESTION_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="qe-timer" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            {dict.questionEditor.timerLabel}
          </label>
          <select
            id="qe-timer"
            value={question.time_limit}
            onChange={(e) =>
              onChange({ ...question, time_limit: Number(e.target.value) })
            }
            className="w-full rounded-xl border border-white/15 bg-[#090b14] px-3.5 py-2.5 text-sm font-semibold text-white focus:border-violet-400 focus:outline-none"
          >
            {TIME_OPTIONS.map((sec) => (
              <option key={sec} value={sec}>
                {t(dict.questionEditor.secondsOption, { sec })}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span id="qe-multiplier-label" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            {dict.questionEditor.multiplierLabel}
          </span>
          <div role="group" aria-labelledby="qe-multiplier-label" className="grid grid-cols-2 rounded-xl border border-white/15 bg-[#090b14] p-1">
            {([1, 2] as const).map((mult) => (
              <button
                key={mult}
                type="button"
                aria-pressed={question.points_multiplier === mult}
                onClick={() => onChange({ ...question, points_multiplier: mult })}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  question.points_multiplier === mult
                    ? mult === 2
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {mult === 1
                  ? dict.questionEditor.standardMult
                  : dict.questionEditor.doubleMult}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Prompt */}
      <div>
        <label htmlFor="qe-prompt" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
          {dict.questionEditor.promptLabel}
        </label>
        <textarea
          id="qe-prompt"
          rows={2}
          value={question.prompt}
          onChange={(e) => onChange({ ...question, prompt: e.target.value })}
          placeholder={dict.questionEditor.promptPlaceholder}
          className="w-full rounded-2xl border border-white/15 bg-[#090b14] px-4 py-3 text-base sm:text-lg font-semibold text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
        />
      </div>

      {/* Optional Media URL & Accessible Alt-Text */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="qe-media-url" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dict.questionEditor.mediaUrlLabel}</span>
          </label>
          <input
            id="qe-media-url"
            type="url"
            value={question.media_url ?? ''}
            onChange={(e) =>
              onChange({ ...question, media_url: e.target.value || null })
            }
            placeholder={dict.questionEditor.mediaUrlPlaceholder}
            className="w-full rounded-xl border border-white/15 bg-[#090b14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-violet-400 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="qe-media-alt" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            {dict.a11y.mediaAltLabel}
          </label>
          <input
            id="qe-media-alt"
            type="text"
            value={question.media_alt ?? ''}
            onChange={(e) =>
              onChange({ ...question, media_alt: e.target.value || null })
            }
            placeholder={dict.a11y.mediaAltPlaceholder}
            className="w-full rounded-xl border border-white/15 bg-[#090b14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Mode-specific Answer Editor */}
      {question.type === 'quiz' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {dict.questionEditor.choicesHeader}
            </span>
            {question.options.length < 4 && (
              <button
                type="button"
                onClick={() => {
                  const ids = ['a', 'b', 'c', 'd'];
                  const nextId =
                    ids.find((id) => !question.options.some((o) => o.id === id)) ??
                    `opt-${Date.now()}`;
                  onChange({
                    ...question,
                    options: [
                      ...question.options,
                      {
                        id: nextId,
                        label: t(dict.questionEditor.optionPrefix, {
                          index: question.options.length + 1,
                        }),
                        colorIndex: question.options.length % 4,
                      },
                    ],
                  });
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/15"
              >
                <Plus className="h-3.5 w-3.5" /> {dict.questionEditor.addChoiceBtn}
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {question.options.map((opt, idx) => {
              const correctId = (question.correct_answer as { optionId?: string }).optionId;
              const isCorrect = correctId === opt.id;
              const borderPalette = [
                'border-rose-500/40',
                'border-blue-500/40',
                'border-amber-400/40',
                'border-emerald-500/40',
              ][idx % 4];

              return (
                <div
                  key={opt.id}
                  className={`flex items-center gap-2 rounded-2xl border bg-[#090b14] p-2.5 ${borderPalette}`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      onChange({ ...question, correct_answer: { optionId: opt.id } })
                    }
                    title={dict.questionEditor.markCorrectTitle}
                    aria-pressed={isCorrect}
                    aria-label={`${dict.questionEditor.markCorrectTitle}: ${
                      opt.label || t(dict.questionEditor.choicePlaceholder, { index: idx + 1 })
                    }`}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                      isCorrect
                        ? 'border-emerald-300 bg-emerald-500 text-slate-950'
                        : 'border-white/15 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Check className="h-5 w-5 stroke-[3]" aria-hidden="true" />
                  </button>
                  <input
                    type="text"
                    aria-label={t(dict.questionEditor.choicePlaceholder, { index: idx + 1 })}
                    value={opt.label}
                    onChange={(e) => {
                      const nextOpts = question.options.map((o) =>
                        o.id === opt.id ? { ...o, label: e.target.value } : o
                      );
                      onChange({ ...question, options: nextOpts });
                    }}
                    placeholder={t(dict.questionEditor.choicePlaceholder, {
                      index: idx + 1,
                    })}
                    className="flex-1 min-w-0 bg-transparent px-1 py-1 text-sm font-semibold text-white focus:outline-none"
                  />
                  {question.options.length > 2 && (
                    <button
                      type="button"
                      title={t(dict.dashboard.deleteAria, {
                        title: opt.label || t(dict.questionEditor.choicePlaceholder, { index: idx + 1 }),
                      })}
                      aria-label={t(dict.dashboard.deleteAria, {
                        title: opt.label || t(dict.questionEditor.choicePlaceholder, { index: idx + 1 }),
                      })}
                      onClick={() => {
                        const filtered = question.options.filter((o) => o.id !== opt.id);
                        const nextCorrect =
                          correctId === opt.id ? filtered[0].id : correctId ?? filtered[0].id;
                        onChange({
                          ...question,
                          options: filtered,
                          correct_answer: { optionId: nextCorrect },
                        });
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {question.type === 'true_false' && (
        <div className="space-y-2">
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
            {dict.questionEditor.selectCorrectLabel}
          </span>
          <div className="grid grid-cols-2 gap-3">
            {question.options.map((opt) => {
              const isCorrect =
                (question.correct_answer as { optionId?: string }).optionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isCorrect}
                  onClick={() =>
                    onChange({ ...question, correct_answer: { optionId: opt.id } })
                  }
                  className={`flex items-center justify-center gap-2 rounded-2xl border py-4 font-display text-lg font-bold transition ${
                    isCorrect
                      ? 'border-emerald-300 bg-emerald-500/20 text-emerald-200 ring-2 ring-emerald-400'
                      : 'border-white/10 bg-[#090b14] text-slate-300 hover:bg-white/5'
                  }`}
                >
                  {isCorrect && <Check className="h-5 w-5" />}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {question.type === 'puzzle' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t(dict.questionEditor.puzzleHeader, {
                count: question.options.length,
              })}
            </span>
            {question.options.length < 4 && (
              <button
                type="button"
                onClick={() => {
                  const nextId = `step-${Date.now()}`;
                  const nextOpts = [
                    ...question.options,
                    {
                      id: nextId,
                      label: t(dict.questionEditor.stepPrefix, {
                        index: question.options.length + 1,
                      }),
                      colorIndex: question.options.length % 4,
                    },
                  ];
                  onChange({
                    ...question,
                    options: nextOpts,
                    correct_answer: { orderedIds: nextOpts.map((o) => o.id) },
                  });
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/15"
              >
                <Plus className="h-3.5 w-3.5" /> {dict.questionEditor.addItemBtn}
              </button>
            )}
          </div>

          <div className="space-y-2">
            {question.options.map((opt, idx) => (
              <div
                key={opt.id}
                className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#090b14] px-3 py-2.5"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 font-mono text-xs font-bold text-amber-300">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  aria-label={t(dict.questionEditor.stepPrefix, { index: idx + 1 })}
                  value={opt.label}
                  onChange={(e) => {
                    const nextOpts = question.options.map((o) =>
                      o.id === opt.id ? { ...o, label: e.target.value } : o
                    );
                    onChange({
                      ...question,
                      options: nextOpts,
                      correct_answer: { orderedIds: nextOpts.map((o) => o.id) },
                    });
                  }}
                  className="flex-1 bg-transparent text-sm font-semibold text-white focus:outline-none"
                />
                {question.options.length > 3 && (
                  <button
                    type="button"
                    title={t(dict.dashboard.deleteAria, {
                      title: opt.label || t(dict.questionEditor.stepPrefix, { index: idx + 1 }),
                    })}
                    aria-label={t(dict.dashboard.deleteAria, {
                      title: opt.label || t(dict.questionEditor.stepPrefix, { index: idx + 1 }),
                    })}
                    onClick={() => {
                      const nextOpts = question.options.filter((o) => o.id !== opt.id);
                      onChange({
                        ...question,
                        options: nextOpts,
                        correct_answer: { orderedIds: nextOpts.map((o) => o.id) },
                      });
                    }}
                    className="rounded-lg p-1 text-slate-500 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {question.type === 'type_answer' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="qe-accepted-answers" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {dict.questionEditor.acceptedAnswersHeader}
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(
                  (question.correct_answer as { caseSensitive?: boolean }).caseSensitive
                )}
                onChange={(e) => {
                  const prev = question.correct_answer as {
                    acceptedAnswers?: string[];
                  };
                  onChange({
                    ...question,
                    correct_answer: {
                      acceptedAnswers: prev.acceptedAnswers ?? [''],
                      caseSensitive: e.target.checked,
                    },
                  });
                }}
                className="rounded border-white/20 bg-[#090b14]"
              />
              {dict.questionEditor.caseSensitiveLabel}
            </label>
          </div>

          <input
            id="qe-accepted-answers"
            type="text"
            value={(
              (question.correct_answer as { acceptedAnswers?: string[] })
                .acceptedAnswers ?? ['']
            ).join(', ')}
            onChange={(e) => {
              const list = e.target.value.split(',').map((s) => s.trimStart());
              const prev = question.correct_answer as { caseSensitive?: boolean };
              onChange({
                ...question,
                correct_answer: {
                  acceptedAnswers: list,
                  caseSensitive: Boolean(prev.caseSensitive),
                },
              });
            }}
            placeholder={dict.questionEditor.acceptedAnswersPlaceholder}
            className="w-full rounded-xl border border-emerald-400/30 bg-[#090b14] px-4 py-3 text-sm font-semibold text-white placeholder:text-slate-600 focus:border-emerald-400 focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
