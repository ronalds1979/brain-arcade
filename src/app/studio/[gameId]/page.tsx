'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Copy,
  Eye,
  Play,
  Plus,
  Save,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { QuestionEditor } from '@/components/studio/QuestionEditor';
import { AiGeneratorModal } from '@/components/studio/AiGeneratorModal';
import { AnswerTiles } from '@/components/live/AnswerTiles';
import { VisionSimulationWrapper } from '@/components/accessibility/VisionSimulationWrapper';
import { repository } from '@/lib/data/repository';
import { createId } from '@/lib/game/pin';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { describeColorName } from '@/lib/accessibility/color-contrast';
import {
  evaluateGameInclusivity,
  type ScorecardCheckId,
} from '@/lib/accessibility/scorecard';
import type { CreatorUser, Game, Question, QuestionType } from '@/types/game';

const ACCENT_COLORS = ['#7c3aed', '#06b6d4', '#ff3b5c', '#f5a600', '#00c864'];

function StudioContent() {
  const params = useParams<{ gameId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { locale, dict, t } = useI18n();

  const [user, setUser] = useState<CreatorUser | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(searchParams.get('ai') === '1');
  const [visionOpen, setVisionOpen] = useState(false);

  const scorecard = evaluateGameInclusivity(questions);

  const checkLabel = (id: ScorecardCheckId) => {
    switch (id) {
      case 'alt_text':
        return dict.a11y.checkAltText;
      case 'clear_prompts':
        return dict.a11y.checkClearPrompts;
      case 'timers':
        return dict.a11y.checkTimers;
      case 'color_independent':
        return dict.a11y.checkColorIndependent;
    }
  };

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

      <main id="main-content" className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#121629]/90 p-4 sm:p-5">
          <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
            <Link
              href="/dashboard"
              aria-label={dict.common.backToDashboard}
              title={dict.common.backToDashboard}
              className="mt-1 sm:mt-0 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div className="flex-1 min-w-0 space-y-2">
              <input
                type="text"
                value={game.title}
                onChange={(e) => setGame({ ...game, title: e.target.value })}
                aria-label={dict.studio.gameTitlePlaceholder}
                placeholder={dict.studio.gameTitlePlaceholder}
                className="w-full bg-transparent font-display text-xl sm:text-2xl font-bold text-white focus:outline-none border-b border-transparent focus:border-violet-400 pb-0.5"
              />
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  value={game.category}
                  onChange={(e) => setGame({ ...game, category: e.target.value })}
                  aria-label={dict.studio.categoryPlaceholder}
                  placeholder={dict.studio.categoryPlaceholder}
                  className="w-32 rounded-lg border border-white/10 bg-[#090b14] px-2.5 py-1.5 text-xs font-semibold text-slate-200 focus:border-violet-400 focus:outline-none"
                />
                <div className="flex items-center gap-1.5">
                  {ACCENT_COLORS.map((c) => {
                    const colorName = describeColorName(c, locale);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setGame({ ...game, cover_color: c })}
                        aria-label={t(dict.studio.colorAria, { color: colorName })}
                        title={colorName}
                        className={`h-8 w-8 rounded-full transition ${
                          game.cover_color === c ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    );
                  })}
                </div>
                <span className="text-xs text-slate-400">
                  {t(dict.a11y.selectedColorLabel, {
                    name: describeColorName(game.cover_color || '#7c3aed', locale),
                  })}
                </span>
                {statusMsg && (
                  <span role="status" aria-live="polite" className="text-xs font-bold text-emerald-300">{statusMsg}</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setGame({ ...game, randomize_answers: !Boolean(game.randomize_answers) })
              }
              aria-pressed={Boolean(game.randomize_answers)}
              title={dict.studio.randomizeAnswersHint}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-bold transition ${
                game.randomize_answers
                  ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              <Shuffle className="h-4 w-4" />
              {dict.studio.randomizeAnswersLabel}
            </button>

            <button
              type="button"
              onClick={() => setVisionOpen((v) => !v)}
              aria-expanded={visionOpen}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-bold transition ${
                visionOpen
                  ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              <Eye className="h-4 w-4" />
              {dict.a11y.visionPreviewToggle}
            </button>

            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 text-xs sm:text-sm font-bold text-cyan-200 hover:bg-cyan-500/25"
            >
              <Sparkles className="h-4 w-4" />
              {dict.studio.aiAssistBtn}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-white/15 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? dict.studio.savingBtn : dict.studio.saveBtn}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleHostLive}
              className="arcade-tile inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-xs sm:text-sm font-bold text-slate-950 disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-slate-950" />
              {dict.studio.hostLiveBtn}
            </button>
          </div>
        </div>

        {/* Inclusivity Readiness Scorecard */}
        <section className="rounded-2xl border border-white/10 bg-[#121629]/80 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className={`h-5 w-5 ${
                  scorecard.score === scorecard.maxScore
                    ? 'text-emerald-400'
                    : 'text-cyan-300'
                }`}
              />
              <h2 className="font-display text-sm sm:text-base font-bold text-white">
                {t(dict.a11y.scorecardTitle, {
                  score: scorecard.score,
                  max: scorecard.maxScore,
                })}
              </h2>
            </div>
            {scorecard.score === scorecard.maxScore && (
              <span className="text-xs font-semibold text-emerald-300">
                {dict.a11y.scorecardAllGood}
              </span>
            )}
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {scorecard.checks.map((chk) => (
              <div
                key={chk.id}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                  chk.passed
                    ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                    : 'border-amber-400/35 bg-amber-500/10 text-amber-200'
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  {chk.passed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
                  )}
                  <span className="truncate">{checkLabel(chk.id)}</span>
                </span>
                {!chk.passed && (
                  <span className="shrink-0 font-mono font-bold">
                    {t(dict.a11y.issuesCount, { count: chk.issueCount })}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Expandable Vision Preview Simulator */}
        {visionOpen && activeQuestion && (
          <VisionSimulationWrapper>
            <div className="rounded-2xl border border-white/10 bg-[#121629] p-5 space-y-4">
              <p className="font-display text-lg sm:text-xl font-bold text-white text-center">
                {activeQuestion.prompt}
              </p>
              <AnswerTiles question={activeQuestion} interactive={false} />
            </div>
          </VisionSimulationWrapper>
        )}

        {error && (
          <div role="alert" className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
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
                const qLabel = t(dict.studio.questionShort, { index: idx + 1 });
                return (
                  <div
                    key={q.id}
                    className={`min-w-[210px] lg:min-w-0 rounded-2xl border p-3 transition ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-500/15 shadow-lg shadow-cyan-500/10'
                        : 'border-white/10 bg-[#121629]/80 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <button
                        type="button"
                        onClick={() => setSelectedIndex(idx)}
                        aria-current={isSelected ? 'true' : undefined}
                        className="text-left font-mono text-xs font-bold text-cyan-300 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                      >
                        {qLabel} ·{' '}
                        {shortTypeLabel(q.type)}
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveQuestion(idx, -1)}
                          disabled={idx === 0}
                          aria-label={t(dict.live.moveUpAria, { label: qLabel })}
                          title={t(dict.live.moveUpAria, { label: qLabel })}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                        >
                          <ArrowUp className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveQuestion(idx, 1)}
                          disabled={idx === questions.length - 1}
                          aria-label={t(dict.live.moveDownAria, { label: qLabel })}
                          title={t(dict.live.moveDownAria, { label: qLabel })}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                        >
                          <ArrowDown className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateQuestion(idx)}
                          aria-label={`${dict.dashboard.duplicateBtn} ${qLabel}`}
                          title={dict.dashboard.duplicateBtn}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                        >
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        </button>
                        {questions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteQuestion(idx)}
                            aria-label={t(dict.dashboard.deleteAria, { title: qLabel })}
                            title={t(dict.dashboard.deleteAria, { title: qLabel })}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      aria-current={isSelected ? 'true' : undefined}
                      className="w-full text-left text-sm font-semibold text-white line-clamp-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      {q.prompt || dict.studio.untitledQuestion}
                    </button>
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
