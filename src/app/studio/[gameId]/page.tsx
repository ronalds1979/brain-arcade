'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  Play,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { QuestionEditor } from '@/components/studio/QuestionEditor';
import { AiGeneratorModal } from '@/components/studio/AiGeneratorModal';
import { repository } from '@/lib/data/repository';
import { createId } from '@/lib/game/pin';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { CreatorUser, Game, Question, QuestionType } from '@/types/game';

const ACCENT_COLORS = ['#7c3aed', '#06b6d4', '#ff3b5c', '#f5a600', '#00c864'];

function StudioContent() {
  const params = useParams<{ gameId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { dict, t } = useI18n();

  const [user, setUser] = useState<CreatorUser | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(searchParams.get('ai') === '1');

  const shortTypeLabel = (type: QuestionType) => {
    switch (type) {
      case 'quiz':
        return dict.questionTypes.quizShort;
      case 'true_false':
        return dict.questionTypes.true_falseShort;
      case 'puzzle':
        return dict.questionTypes.puzzleShort;
      case 'type_answer':
        return dict.questionTypes.type_answerShort;
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const currentUser = await repository.getCurrentUser();
        if (!active) return;
        if (!currentUser) {
          router.replace('/auth');
          return;
        }
        setUser(currentUser);

        const loaded = await repository.getGameWithQuestions(params.gameId);
        if (!active) return;
        if (!loaded) {
          setError(dict.studio.notFound);
          setLoading(false);
          return;
        }
        const { questions: qs, ...gameMeta } = loaded;
        setGame(gameMeta);
        setQuestions(qs);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : dict.studio.loadError);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [dict.studio.loadError, dict.studio.notFound, params.gameId, router]);

  const activeQuestion = questions[selectedIndex] ?? null;

  const handleSave = async (): Promise<boolean> => {
    if (!game) return false;
    setSaving(true);
    setError(null);
    setStatusMsg(null);
    try {
      const cleaned = questions.map((q) => {
        if (q.type === 'type_answer') {
          const raw = q.correct_answer as {
            acceptedAnswers?: string[];
            caseSensitive?: boolean;
          };
          return {
            ...q,
            correct_answer: {
              acceptedAnswers: (raw.acceptedAnswers ?? []).map((s) => s.trim()).filter(Boolean),
              caseSensitive: Boolean(raw.caseSensitive),
            },
          };
        }
        return q;
      });
      const saved = await repository.saveGameWithQuestions(game, cleaned);
      setQuestions(saved.questions);
      setStatusMsg(dict.studio.savedBadge);
      setTimeout(() => setStatusMsg(null), 2500);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.studio.saveError);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleHostLive = async () => {
    if (!game || !user) return;
    if (questions.length === 0) {
      setError(dict.studio.addQuestionBeforeHostError);
      return;
    }
    const ok = await handleSave();
    if (!ok) return;
    const session = await repository.createSession(game.id, user.id);
    router.push(`/host/${session.id}`);
  };

  const addQuestion = () => {
    if (!game) return;
    const nextQ: Question = {
      id: createId('q'),
      game_id: game.id,
      order_index: questions.length,
      type: 'quiz',
      prompt: t(dict.studio.defaultQuestionPrompt, { index: questions.length + 1 }),
      time_limit: 20,
      points_multiplier: 1,
      options: [
        { id: 'a', label: t(dict.questionEditor.optionPrefix, { index: 'A' }), colorIndex: 0 },
        { id: 'b', label: t(dict.questionEditor.optionPrefix, { index: 'B' }), colorIndex: 1 },
        { id: 'c', label: t(dict.questionEditor.optionPrefix, { index: 'C' }), colorIndex: 2 },
        { id: 'd', label: t(dict.questionEditor.optionPrefix, { index: 'D' }), colorIndex: 3 },
      ],
      correct_answer: { optionId: 'a' },
    };
    setQuestions((prev) => [...prev, nextQ]);
    setSelectedIndex(questions.length);
  };

  const duplicateQuestion = (idx: number) => {
    const src = questions[idx];
    if (!src) return;
    const copy: Question = {
      ...src,
      id: createId('q'),
      prompt: `${src.prompt} ${dict.studio.questionCopySuffix}`,
    };
    const next = [...questions];
    next.splice(idx + 1, 0, copy);
    setQuestions(next);
    setSelectedIndex(idx + 1);
  };

  const moveQuestion = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= questions.length) return;
    const next = [...questions];
    [next[idx], next[target]] = [next[target], next[idx]];
    setQuestions(next);
    setSelectedIndex(target);
  };

  const deleteQuestion = (idx: number) => {
    if (questions.length <= 1) return;
    const next = questions.filter((_, i) => i !== idx);
    setQuestions(next);
    setSelectedIndex(Math.max(0, Math.min(idx, next.length - 1)));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-8 text-slate-400">
          {dict.studio.loading}
        </main>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 gap-4">
          <p className="text-rose-300">{error || dict.studio.notFound}</p>
          <Link href="/dashboard" className="text-cyan-300 underline">
            {dict.common.backToDashboard}
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#121629]/90 p-4 sm:p-5">
          <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
            <Link
              href="/dashboard"
              className="mt-1 sm:mt-0 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="flex-1 min-w-0 space-y-2">
              <input
                type="text"
                value={game.title}
                onChange={(e) => setGame({ ...game, title: e.target.value })}
                placeholder={dict.studio.gameTitlePlaceholder}
                className="w-full bg-transparent font-display text-xl sm:text-2xl font-bold text-white focus:outline-none border-b border-transparent focus:border-violet-400 pb-0.5"
              />
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={game.category}
                  onChange={(e) => setGame({ ...game, category: e.target.value })}
                  placeholder={dict.studio.categoryPlaceholder}
                  className="w-32 rounded-lg border border-white/10 bg-[#090b14] px-2.5 py-1 text-xs font-semibold text-slate-200 focus:border-violet-400 focus:outline-none"
                />
                <div className="flex items-center gap-1.5">
                  {ACCENT_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setGame({ ...game, cover_color: c })}
                      aria-label={t(dict.studio.colorAria, { color: c })}
                      className={`h-5 w-5 rounded-full transition ${
                        game.cover_color === c ? 'ring-2 ring-white scale-110' : 'opacity-65'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                {statusMsg && (
                  <span className="text-xs font-bold text-emerald-300">{statusMsg}</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-cyan-200 hover:bg-cyan-500/25"
            >
              <Sparkles className="h-4 w-4" />
              {dict.studio.aiAssistBtn}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/15 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? dict.studio.savingBtn : dict.studio.saveBtn}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleHostLive}
              className="arcade-tile inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-slate-950" />
              {dict.studio.hostLiveBtn}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {/* Studio Workspace */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Question List Sidebar / Mobile Strip */}
          <aside className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-400">
                {t(dict.studio.questionsHeading, { count: questions.length })}
              </h2>
              <button
                type="button"
                onClick={addQuestion}
                className="inline-flex items-center gap-1 rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-500"
              >
                <Plus className="h-3.5 w-3.5" />
                {dict.studio.addQuestionBtn}
              </button>
            </div>

            <div className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
              {questions.map((q, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <div
                    key={q.id}
                    className={`min-w-[210px] lg:min-w-0 rounded-2xl border p-3 transition cursor-pointer ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-500/15 shadow-lg shadow-cyan-500/10'
                        : 'border-white/10 bg-[#121629]/80 hover:border-white/20'
                    }`}
                    onClick={() => setSelectedIndex(idx)}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-cyan-300">
                        {t(dict.studio.questionShort, { index: idx + 1 })} ·{' '}
                        {shortTypeLabel(q.type)}
                      </span>
                      <div
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => moveQuestion(idx, -1)}
                          disabled={idx === 0}
                          className="rounded p-1 text-slate-400 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveQuestion(idx, 1)}
                          disabled={idx === questions.length - 1}
                          className="rounded p-1 text-slate-400 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateQuestion(idx)}
                          className="rounded p-1 text-slate-400 hover:bg-white/10"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        {questions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteQuestion(idx)}
                            className="rounded p-1 text-slate-400 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-white line-clamp-2">
                      {q.prompt || dict.studio.untitledQuestion}
                    </p>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Active Question Editor */}
          <section className="lg:col-span-8">
            {activeQuestion ? (
              <QuestionEditor
                question={activeQuestion}
                onChange={(updated) => {
                  setQuestions((prev) =>
                    prev.map((q, idx) => (idx === selectedIndex ? updated : q))
                  );
                }}
              />
            ) : (
              <div className="rounded-3xl border border-white/10 bg-[#121629] p-10 text-center text-slate-400">
                {dict.studio.selectPrompt}
              </div>
            )}
          </section>
        </div>
      </main>

      <AiGeneratorModal
        open={aiOpen}
        gameId={game.id}
        onClose={() => setAiOpen(false)}
        onQuestionsGenerated={(generated) => {
          setQuestions((prev) => {
            const startIdx = prev.length;
            const merged = [
              ...prev,
              ...generated.map((q, i) => ({
                ...q,
                game_id: game.id,
                order_index: startIdx + i,
              })),
            ];
            setSelectedIndex(startIdx);
            return merged;
          });
        }}
      />
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-400">
          ...
        </div>
      }
    >
      <StudioContent />
    </Suspense>
  );
}
