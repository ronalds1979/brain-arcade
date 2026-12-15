'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, Minus, Plus, Sparkles, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { Question, QuestionType } from '@/types/game';

interface AiGeneratorModalProps {
  open: boolean;
  gameId: string;
  onClose: () => void;
  onQuestionsGenerated: (questions: Question[]) => void;
}

export function AiGeneratorModal({
  open,
  gameId,
  onClose,
  onQuestionsGenerated,
}: AiGeneratorModalProps) {
  const { locale, dict, t } = useI18n();
  const [topicOrText, setTopicOrText] = useState('');
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>([
    'quiz',
    'true_false',
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const topicRef = useRef<HTMLTextAreaElement | null>(null);
  const loadingRef = useRef(false);
  loadingRef.current = loading;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    topicRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loadingRef.current) {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus();
    };
  }, [open]);

  if (!open) return null;

  const MODE_OPTIONS: Array<{ type: QuestionType; label: string }> = [
    { type: 'quiz', label: dict.questionTypes.quiz },
    { type: 'true_false', label: dict.questionTypes.true_false },
    { type: 'puzzle', label: dict.questionTypes.puzzle },
    { type: 'type_answer', label: dict.questionTypes.type_answer },
  ];

  const toggleType = (type: QuestionType) => {
    setSelectedTypes((prev) => {
      if (prev.includes(type)) {
        return prev.length > 1 ? prev.filter((item) => item !== type) : prev;
      }
      return [...prev, type];
    });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicOrText,
          count,
          difficulty,
          questionTypes: selectedTypes,
          gameId,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || dict.aiModal.failedError);
      }
      onQuestionsGenerated(data.questions as Question[]);
      setTopicOrText('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.aiModal.failedError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-generator-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl border border-cyan-400/30 bg-[#121629] p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-300" aria-hidden="true" />
            <h2 id="ai-generator-modal-title" className="font-display text-xl font-bold text-white">
              {dict.aiModal.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label={dict.a11y.closeBtn}
            title={dict.a11y.closeBtn}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 mb-4">
          {dict.aiModal.description}
        </p>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs sm:text-sm text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label htmlFor="ai-modal-topic" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              {dict.aiModal.topicLabel}
            </label>
            <textarea
              id="ai-modal-topic"
              ref={topicRef}
              required
              rows={4}
              value={topicOrText}
              onChange={(e) => setTopicOrText(e.target.value)}
              placeholder={dict.aiModal.topicPlaceholder}
              className="w-full rounded-xl border border-white/15 bg-[#090b14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="ai-modal-count" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                {t(dict.aiModal.questionsCountLabel, { count })}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={count <= 3}
                  onClick={() => setCount((c) => Math.max(3, c - 1))}
                  aria-label={dict.a11y.decreaseQuestionsAria}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#090b14] text-white hover:bg-white/10 disabled:opacity-35"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <input
                  id="ai-modal-count"
                  type="range"
                  min={3}
                  max={10}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
                <button
                  type="button"
                  disabled={count >= 10}
                  onClick={() => setCount((c) => Math.min(10, c + 1))}
                  aria-label={dict.a11y.increaseQuestionsAria}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#090b14] text-white hover:bg-white/10 disabled:opacity-35"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="ai-modal-difficulty" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                {dict.aiModal.difficultyLabel}
              </label>
              <select
                id="ai-modal-difficulty"
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')
                }
                className="w-full rounded-xl border border-white/15 bg-[#090b14] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="easy">{dict.difficulty.easy}</option>
                <option value="medium">{dict.difficulty.medium}</option>
                <option value="hard">{dict.difficulty.hard}</option>
              </select>
            </div>
          </div>

          <div>
            <p id="ai-modal-modes-label" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              {dict.aiModal.modesLabel}
            </p>
            <div role="group" aria-labelledby="ai-modal-modes-label" className="flex flex-wrap gap-2">
              {MODE_OPTIONS.map((m) => {
                const active = selectedTypes.includes(m.type);
                return (
                  <button
                    key={m.type}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleType(m.type)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-white/10 bg-[#090b14] text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !topicOrText.trim()}
            aria-busy={loading}
            className="arcade-tile flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-3.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {dict.aiModal.generatingBtn}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {t(dict.aiModal.generateBtn, { count })}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
