'use client';

import { useState } from 'react';
import { Loader2, Sparkles, X } from 'lucide-react';
import type { Question, QuestionType } from '@/types/game';

interface AiGeneratorModalProps {
  open: boolean;
  gameId: string;
  onClose: () => void;
  onQuestionsGenerated: (questions: Question[]) => void;
}

const MODE_OPTIONS: Array<{ type: QuestionType; label: string }> = [
  { type: 'quiz', label: 'Classic Quiz' },
  { type: 'true_false', label: 'True / False' },
  { type: 'puzzle', label: 'Puzzle Order' },
  { type: 'type_answer', label: 'Type Answer' },
];

export function AiGeneratorModal({
  open,
  gameId,
  onClose,
  onQuestionsGenerated,
}: AiGeneratorModalProps) {
  const [topicOrText, setTopicOrText] = useState('');
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>([
    'quiz',
    'true_false',
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const toggleType = (t: QuestionType) => {
    setSelectedTypes((prev) => {
      if (prev.includes(t)) {
        return prev.length > 1 ? prev.filter((item) => item !== t) : prev;
      }
      return [...prev, t];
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
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate questions.');
      }
      onQuestionsGenerated(data.questions as Question[]);
      setTopicOrText('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI generation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-cyan-400/30 bg-[#121629] p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-300" />
            <h2 className="font-display text-xl font-bold text-white">
              AI Question Generator
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 mb-4">
          Enter a topic or paste study notes—Gemini will generate ready-to-play questions and append them to this game.
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs sm:text-sm text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Topic or Source Notes
            </label>
            <textarea
              required
              rows={4}
              value={topicOrText}
              onChange={(e) => setTopicOrText(e.target.value)}
              placeholder="e.g. Photosynthesis and cellular respiration for 9th grade biology, or paste a paragraph..."
              className="w-full rounded-xl border border-white/15 bg-[#090b14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Questions ({count})
              </label>
              <input
                type="range"
                min={3}
                max={10}
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')
                }
                className="w-full rounded-xl border border-white/15 bg-[#090b14] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Question Modes
            </label>
            <div className="flex flex-wrap gap-2">
              {MODE_OPTIONS.map((m) => {
                const active = selectedTypes.includes(m.type);
                return (
                  <button
                    key={m.type}
                    type="button"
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
            className="arcade-tile flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-3.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating Questions...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate {count} Questions
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
