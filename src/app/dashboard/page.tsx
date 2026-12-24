'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Copy,
  Edit3,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { ModeBanner } from '@/components/ModeBanner';
import { repository } from '@/lib/data/repository';
import { STARTER_TEMPLATES, type StarterTemplateMeta } from '@/lib/game/starter-games';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { CreatorUser, Game } from '@/types/game';

export default function DashboardPage() {
  const router = useRouter();
  const { dict, t } = useI18n();
  const [user, setUser] = useState<CreatorUser | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cancelDeleteBtnRef = useRef<HTMLButtonElement | null>(null);
  const deleteBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const restoreDeleteFocusIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (confirmDeleteId) {
      cancelDeleteBtnRef.current?.focus();
    } else if (restoreDeleteFocusIdRef.current) {
      const targetId = restoreDeleteFocusIdRef.current;
      restoreDeleteFocusIdRef.current = null;
      deleteBtnRefs.current[targetId]?.focus();
    }
  }, [confirmDeleteId]);

  const cancelDeleteConfirmation = useCallback((gameId: string) => {
    restoreDeleteFocusIdRef.current = gameId;
    setConfirmDeleteId(null);
  }, []);

  const loadGames = useCallback(async (creatorId: string) => {
    const list = await repository.listGames(creatorId);
    setGames(list);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const current = await repository.getCurrentUser();
        if (!active) return;
        if (!current) {
          router.replace('/auth');
          return;
        }
        setUser(current);
        await loadGames(current.id);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : dict.dashboard.loadError);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [dict.dashboard.loadError, loadGames, router]);

  const handleCreateBlank = async (openAiModal = false) => {
    if (!user) return;
    setBusyId('new');
    try {
      const created = await repository.createGame(user.id, {
        title: openAiModal ? dict.dashboard.defaultAiTitle : dict.dashboard.defaultNewTitle,
        category: dict.dashboard.defaultCategory,
      });
      router.push(`/studio/${created.id}${openAiModal ? '?ai=1' : ''}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.dashboard.createError);
      setBusyId(null);
    }
  };

  const handleImportTemplate = async (key: StarterTemplateMeta['key']) => {
    if (!user) return;
    setBusyId(`tpl-${key}`);
    try {
      await repository.createFromStarterTemplate(user.id, key);
      await loadGames(user.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.dashboard.importError);
    } finally {
      setBusyId(null);
    }
  };

  const handleHostLive = async (gameId: string) => {
    if (!user) return;
    setBusyId(`host-${gameId}`);
    try {
      const fullGame = await repository.getGameWithQuestions(gameId);
      if (!fullGame || fullGame.questions.length === 0) {
        setError(dict.dashboard.addQuestionBeforeHostError);
        setBusyId(null);
        return;
      }
      const session = await repository.createSession(gameId, user.id);
      router.push(`/host/${session.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.dashboard.launchError);
      setBusyId(null);
    }
  };

  const handleDuplicate = async (gameId: string) => {
    if (!user) return;
    setBusyId(`dup-${gameId}`);
    try {
      await repository.duplicateGame(gameId, user.id);
      await loadGames(user.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.dashboard.duplicateError);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (gameId: string) => {
    if (!user) return;
    setBusyId(`del-${gameId}`);
    try {
      await repository.deleteGame(gameId);
      setConfirmDeleteId(null);
      await loadGames(user.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.dashboard.deleteError);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <ModeBanner />

      <main id="main-content" className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              {dict.dashboard.headerLabel} {user ? `· ${user.displayName}` : ''}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
              {dict.dashboard.heading}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => handleCreateBlank(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-3 text-sm font-bold text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-cyan-300" />
              {dict.dashboard.aiGeneratorBtn}
            </button>

            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => handleCreateBlank(false)}
              className="arcade-tile inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {dict.dashboard.createGameBtn}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {/* Starter Templates */}
        <section className="rounded-2xl border border-white/10 bg-[#121629]/70 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            <Zap className="h-3.5 w-3.5 text-amber-300" />
            <span>{dict.dashboard.starterTemplatesTitle}</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {STARTER_TEMPLATES.map((tpl) => (
              <button
                key={tpl.key}
                type="button"
                disabled={busyId !== null}
                onClick={() => handleImportTemplate(tpl.key)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-200 transition hover:border-violet-400/50 hover:bg-violet-500/15 disabled:opacity-50"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: tpl.cover_color }}
                />
                <span>+ {tpl.title}</span>
                <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] text-slate-400">
                  {tpl.badge}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Games Grid */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-52 animate-pulse rounded-3xl border border-white/10 bg-[#121629]/70"
              />
            ))}
          </div>
        ) : games.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-[#121629]/50 p-12 text-center">
            <h2 className="font-display text-xl font-bold text-white mb-2">
              {dict.dashboard.emptyTitle}
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              {dict.dashboard.emptySubtitle}
            </p>
            <button
              type="button"
              onClick={() => handleCreateBlank(false)}
              className="arcade-tile inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              {dict.dashboard.createFirstBtn}
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {games.map((game) => (
              <article
                key={game.id}
                className="flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#121629]/95 shadow-xl transition hover:border-white/20"
              >
                <div>
                  <div
                    className="h-2.5 w-full"
                    style={{ backgroundColor: game.cover_color || '#7c3aed' }}
                  />
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-300">
                        {game.category || dict.dashboard.defaultCategory}
                      </span>
                      <span className="font-mono text-xs font-bold text-cyan-300">
                        {t(dict.dashboard.questionsCount, {
                          count: game.question_count ?? 0,
                        })}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-white line-clamp-1">
                      {game.title}
                    </h2>
                    <p className="text-sm text-slate-400 line-clamp-2 min-h-[40px]">
                      {game.description || dict.dashboard.defaultDescription}
                    </p>
                  </div>
                </div>

                <div className="border-t border-white/10 bg-black/20 p-4 space-y-2.5">
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => handleHostLive(game.id)}
                    className="arcade-tile flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-50"
                  >
                    <Play className="h-4 w-4 fill-slate-950" />
                    {busyId === `host-${game.id}`
                      ? dict.dashboard.launchingBtn
                      : dict.dashboard.hostLiveBtn}
                  </button>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/studio/${game.id}`}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      {dict.dashboard.editBtn}
                    </Link>
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() => handleDuplicate(game.id)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {dict.dashboard.duplicateBtn}
                    </button>
                    {confirmDeleteId === game.id ? (
                      <div
                        role="group"
                        aria-label={t(dict.dashboard.deleteAria, { title: game.title })}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape' && busyId === null) {
                            e.stopPropagation();
                            cancelDeleteConfirmation(game.id);
                          }
                        }}
                        className="flex items-center gap-1.5"
                      >
                        <button
                          ref={cancelDeleteBtnRef}
                          type="button"
                          disabled={busyId !== null}
                          onClick={() => cancelDeleteConfirmation(game.id)}
                          className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
                        >
                          {dict.common.cancel}
                        </button>
                        <button
                          type="button"
                          disabled={busyId !== null}
                          aria-busy={busyId === `del-${game.id}`}
                          onClick={() => handleDelete(game.id)}
                          className="rounded-xl bg-rose-600 px-2.5 py-2 text-xs font-bold text-white transition hover:bg-rose-500 disabled:opacity-50"
                        >
                          {dict.dashboard.confirmDeleteBtn}
                        </button>
                      </div>
                    ) : (
                      <button
                        ref={(el) => { deleteBtnRefs.current[game.id] = el; }}
                        type="button"
                        onClick={() => setConfirmDeleteId(game.id)}
                        aria-label={t(dict.dashboard.deleteAria, { title: game.title })}
                        title={t(dict.dashboard.deleteAria, { title: game.title })}
                        className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 transition hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
