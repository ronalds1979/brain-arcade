'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Accessibility,
  Ban,
  CheckCircle2,
  Clock,
  Flame,
  Gamepad2,
  XCircle,
  Zap,
} from 'lucide-react';
import { repository } from '@/lib/data/repository';
import { RoomChannel } from '@/lib/realtime/room-channel';
import { getDisplayQuestion } from '@/lib/game/pin';
import { calculatePoints, gradeAnswer, rankPlayers } from '@/lib/game/scoring';
import { getAvatarById } from '@/lib/game/avatars';
import { soundFx } from '@/lib/audio/sound-fx';
import { AnswerTiles } from '@/components/live/AnswerTiles';
import { LeaderboardView } from '@/components/live/LeaderboardView';
import { PodiumView } from '@/components/live/PodiumView';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ReadAloudText } from '@/components/accessibility/ReadAloudText';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useAccessibility } from '@/lib/accessibility/AccessibilityProvider';
import { getEffectiveTimeLimit } from '@/lib/accessibility/types';
import { triggerHaptic } from '@/lib/accessibility/haptics';
import type {
  AnswerPayload,
  GameSession,
  GameWithQuestions,
  Player,
  PlayerAnswer,
  TimerPaceMode,
} from '@/types/game';

function PlayRoomContent() {
  const params = useParams<{ sessionId: string }>();
  const searchParams = useSearchParams();
  const { dict, t, formatNumber } = useI18n();
  const { prefs, setDrawerOpen } = useAccessibility();
  const sessionId = params.sessionId;

  const [session, setSession] = useState<GameSession | null>(null);
  const [game, setGame] = useState<GameWithQuestions | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [playerId, setPlayerId] = useState<string>(
    searchParams.get('playerId') ?? ''
  );
  const [submittedPayload, setSubmittedPayload] = useState<AnswerPayload | null>(
    null
  );
  const [myAnswer, setMyAnswer] = useState<PlayerAnswer | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const channelRef = useRef<RoomChannel | null>(null);
  const syncStateRef = useRef<((opts?: { includePlayers?: boolean }) => Promise<void>) | null>(null);
  const playerIdRef = useRef(playerId);
  const sessionStatusRef = useRef<GameSession['status'] | undefined>(undefined);
  const myAnswerRef = useRef<PlayerAnswer | null>(null);
  const playedResultSoundRef = useRef<string>('');

  // Recover playerId from sessionStorage if refreshed without query param
  useEffect(() => {
    if (!playerId && typeof window !== 'undefined') {
      const raw = window.sessionStorage.getItem(`brain-arcade-player-${sessionId}`);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as Player;
          setPlayerId(parsed.id);
        } catch {
          // ignore
        }
      }
    }
  }, [playerId, sessionId]);

  const timerPace: TimerPaceMode =
    (session?.settings?.timerPace as TimerPaceMode | undefined) ?? 'standard';
  const randomizeAnswers = Boolean(session?.settings?.randomizeAnswers);

  const currentQuestion = useMemo(() => {
    if (!game || !session) return null;
    const raw = game.questions[session.current_question_index] ?? null;
    if (!raw) return null;
    return getDisplayQuestion(raw, session.id, randomizeAnswers);
    // ⚡ Bolt: Key on session?.id and current_question_index instead of the whole session object
    // so the 2.5s safety poll does not recreate currentQuestion or restart the countdown effect.
  }, [game, randomizeAnswers, session?.id, session?.current_question_index]);

  const effectiveTimeLimit = useMemo(() => {
    if (!currentQuestion) return null;
    return getEffectiveTimeLimit(currentQuestion.time_limit, timerPace);
  }, [currentQuestion, timerPace]);

  const me = useMemo(
    () => players.find((p) => p.id === playerId) ?? null,
    [playerId, players]
  );

  const myRank = useMemo(() => {
    const ranked = rankPlayers(players);
    return ranked.find((p) => p.id === playerId)?.rank ?? null;
  }, [playerId, players]);

  const syncState = useCallback(
    async (opts?: { includePlayers?: boolean }) => {
      try {
        // ⚡ Bolt: During QUESTION_INTRO and ACTIVE_QUESTION the player screen only shows `me`
        // (updated locally on submit; kicks arrive via Realtime), so skip redundant listPlayers()
        // polling unless requested or transitioning into a ranking/roster phase.
        const currentStatus = sessionStatusRef.current;
        const shouldFetchPlayersEagerly =
          Boolean(opts?.includePlayers) ||
          (currentStatus !== 'QUESTION_INTRO' && currentStatus !== 'ACTIVE_QUESTION');

        const [sess, eagerPlayers] = await Promise.all([
          repository.getSessionById(sessionId),
          shouldFetchPlayersEagerly
            ? repository.listPlayers(sessionId)
            : Promise.resolve(null),
        ]);

        if (sess) {
          sessionStatusRef.current = sess.status;
          setSession(sess);
        }

        if (eagerPlayers !== null) {
          setPlayers(eagerPlayers);
        } else if (
          sess &&
          sess.status !== 'QUESTION_INTRO' &&
          sess.status !== 'ACTIVE_QUESTION'
        ) {
          const pList = await repository.listPlayers(sessionId);
          setPlayers(pList);
        }

        // ⚡ Bolt: Only fetch the current player's single answer row (not all N players' answers),
        // and skip altogether outside answer/result phases or once myAnswer for this question is cached.
        if (
          sess &&
          game &&
          playerId &&
          (sess.status === 'ACTIVE_QUESTION' || sess.status === 'QUESTION_RESULT')
        ) {
          const q = game.questions[sess.current_question_index];
          if (q && myAnswerRef.current?.question_id !== q.id) {
            const mine = await repository.getPlayerAnswerForQuestion(
              sessionId,
              playerId,
              q.id
            );
            myAnswerRef.current = mine;
            setMyAnswer(mine);
            if (mine) {
              setSubmittedPayload(mine.answer_payload);
            }
          }
        }
      } catch {
        // Ignore transient poll errors
      }
    },
    [game, playerId, sessionId]
  );

  // Initial load
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const sess = await repository.getSessionById(sessionId);
        if (!active) return;
        if (!sess) {
          setError(dict.play.notFound);
          setLoading(false);
          return;
        }
        setSession(sess);

        const [loadedGame, pList] = await Promise.all([
          repository.getGameWithQuestions(sess.game_id),
          repository.listPlayers(sessionId),
        ]);
        if (!active) return;
        setGame(loadedGame);
        setPlayers(pList);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : dict.play.connectError);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [dict.play.connectError, dict.play.notFound, sessionId]);

  // Reset per-question state on new question
  useEffect(() => {
    if (!session || !currentQuestion) return;
    if (session.status === 'QUESTION_INTRO') {
      setSubmittedPayload(null);
      myAnswerRef.current = null;
      setMyAnswer(null);
      if (game) {
        setLiveAnnouncement(
          t(dict.host.questionCounter, {
            current: session.current_question_index + 1,
            total: game.questions.length,
          })
        );
      }
    }
  }, [
    currentQuestion,
    dict.host.questionCounter,
    game,
    session?.current_question_index,
    session?.status,
    t,
  ]);

  // Play personal feedback sound, haptic & live-region announcement when QUESTION_RESULT opens
  useEffect(() => {
    if (!session || session.status !== 'QUESTION_RESULT' || !currentQuestion) return;
    const key = `${session.id}-${currentQuestion.id}`;
    if (playedResultSoundRef.current === key) return;
    playedResultSoundRef.current = key;

    if (myAnswer?.is_correct) {
      soundFx.playCorrect();
      triggerHaptic('correct', prefs.hapticsEnabled);
      setLiveAnnouncement(
        `${dict.play.correctTitle} ${t(dict.play.pointsEarned, {
          points: formatNumber(myAnswer.points_awarded),
        })}`
      );
    } else {
      soundFx.playWrong();
      triggerHaptic('wrong', prefs.hapticsEnabled);
      setLiveAnnouncement(
        myAnswer ? dict.play.wrongTitle : dict.play.timesUpTitle
      );
    }
  }, [
    currentQuestion,
    dict.play.correctTitle,
    dict.play.pointsEarned,
    dict.play.timesUpTitle,
    dict.play.wrongTitle,
    formatNumber,
    myAnswer,
    prefs.hapticsEnabled,
    session,
    t,
  ]);

  useEffect(() => {
    syncStateRef.current = syncState;
  }, [syncState]);

  useEffect(() => {
    playerIdRef.current = playerId;
  }, [playerId]);

  useEffect(() => {
    sessionStatusRef.current = session?.status;
  }, [session?.status]);

  useEffect(() => {
    myAnswerRef.current = myAnswer;
  }, [myAnswer]);

  // Subscribe to RoomChannel + lightweight safety sync poll
  // ⚡ Bolt: Keep syncState and playerId in refs so RoomChannel subscribes once per sessionId
  // instead of tearing down and re-subscribing when `game` finishes loading.
  useEffect(() => {
    if (!sessionId) return;
    const channel = new RoomChannel(sessionId, (event) => {
      if (event.type === 'state_changed') {
        sessionStatusRef.current = event.session.status;
        setSession(event.session);
        if (
          event.session.status === 'QUESTION_RESULT' ||
          event.session.status === 'LEADERBOARD' ||
          event.session.status === 'PODIUM'
        ) {
          syncStateRef.current?.({ includePlayers: true });
        }
      } else if (
        event.type === 'player_kicked' &&
        event.playerId === playerIdRef.current
      ) {
        setPlayers((prev) =>
          prev.map((p) =>
            p.id === event.playerId ? { ...p, is_kicked: true } : p
          )
        );
      } else if (event.type === 'sync_refresh') {
        syncStateRef.current?.({ includePlayers: true });
      }
    });
    channel.subscribe();
    channelRef.current = channel;

    const poll = setInterval(() => {
      syncStateRef.current?.();
    }, 2500);

    return () => {
      clearInterval(poll);
      channel.unsubscribe();
      channelRef.current = null;
    };
  }, [sessionId]);

  // Active question local countdown bar (if timed)
  useEffect(() => {
    if (!session || session.status !== 'ACTIVE_QUESTION' || !currentQuestion) return;

    setLiveAnnouncement(currentQuestion.prompt);

    if (effectiveTimeLimit === null) {
      setSecondsLeft(0);
      return;
    }

    const totalSec = effectiveTimeLimit;
    const startedMs = session.question_started_at
      ? new Date(session.question_started_at).getTime()
      : Date.now();
    let announced10 = false;
    let announced5 = false;

    const tick = () => {
      const elapsedSec = (Date.now() - startedMs) / 1000;
      const remaining = Math.max(0, totalSec - elapsedSec);
      setSecondsLeft(remaining);

      const ceilSec = Math.ceil(remaining);
      if (ceilSec === 10 && !announced10) {
        announced10 = true;
        setLiveAnnouncement(t(dict.a11y.secondsRemainingAnnounce, { sec: 10 }));
      }
      if (ceilSec === 5 && !announced5) {
        announced5 = true;
        triggerHaptic('urgent', prefs.hapticsEnabled);
        setLiveAnnouncement(t(dict.a11y.secondsRemainingAnnounce, { sec: 5 }));
      }
    };
    tick();
    const interval = setInterval(tick, 200);
    return () => clearInterval(interval);
  }, [
    currentQuestion,
    dict.a11y.secondsRemainingAnnounce,
    effectiveTimeLimit,
    prefs.hapticsEnabled,
    session?.question_started_at,
    session?.status,
    t,
  ]);

  const handleSubmitAnswer = async (payload: AnswerPayload) => {
    if (!session || !currentQuestion || !me || myAnswer || submittedPayload) {
      return;
    }

    setSubmittedPayload(payload);
    setLiveAnnouncement(dict.play.answerLockedTitle);
    soundFx.playSubmit();

    const effectiveSec = effectiveTimeLimit ?? currentQuestion.time_limit;
    const startedMs = session.question_started_at
      ? new Date(session.question_started_at).getTime()
      : Date.now();
    const responseTimeMs = Math.max(
      0,
      Math.min(effectiveSec * 1000, Date.now() - startedMs)
    );
    const isCorrect = gradeAnswer(currentQuestion, payload);
    const pts = calculatePoints({
      isCorrect,
      responseTimeMs,
      timeLimitSec: effectiveSec,
      pointsMultiplier: currentQuestion.points_multiplier,
      currentStreak: me.streak,
    });

    try {
      const saved = await repository.submitAnswer({
        sessionId: session.id,
        playerId: me.id,
        questionId: currentQuestion.id,
        answerPayload: payload,
        isCorrect,
        responseTimeMs,
        pointsAwarded: pts.pointsAwarded,
        newStreak: pts.newStreak,
      });
      // ⚡ Bolt: Apply saved answer + score delta locally instead of firing syncState()
      // (which previously triggered 3 extra queries per player right at submission peak).
      const isNewAnswer = myAnswerRef.current?.id !== saved.id;
      myAnswerRef.current = saved;
      setMyAnswer(saved);
      if (isNewAnswer) {
        setPlayers((prev) =>
          prev.map((p) =>
            p.id === me.id
              ? {
                  ...p,
                  score: p.score + saved.points_awarded,
                  streak: saved.streak_at_answer,
                  best_streak: Math.max(p.best_streak, saved.streak_at_answer),
                  correct_count: p.correct_count + (saved.is_correct ? 1 : 0),
                }
              : p
          )
        );
      }
      await channelRef.current?.emit({
        type: 'answer_submitted',
        answer: saved,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.play.submitError);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-300">
        {dict.play.connecting}
      </div>
    );
  }

  if (error || !session || !game) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-rose-300 text-lg">{error || dict.play.sessionMissing}</p>
        <Link
          href="/join"
          className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-bold text-slate-950"
        >
          {dict.play.joinAnotherRoom}
        </Link>
      </div>
    );
  }

  if (me?.is_kicked) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
          <Ban className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-bold text-white">
          {dict.play.removedTitle}
        </h1>
        <p className="text-sm text-slate-400 max-w-sm">
          {dict.play.removedDesc}
        </p>
        <Link
          href="/join"
          className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-bold text-slate-950"
        >
          {dict.play.returnJoinBtn}
        </Link>
      </div>
    );
  }

  const avatar = getAvatarById(me?.avatar ?? 'cyber-fox');

  const resultBannerClasses = myAnswer?.is_correct
    ? prefs.cvdSafePalette
      ? 'border-sky-400/60 bg-sky-500/15'
      : 'border-emerald-400/50 bg-emerald-500/15'
    : prefs.cvdSafePalette
    ? 'border-amber-400/60 bg-amber-500/15'
    : 'border-rose-400/40 bg-rose-500/15';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Screen-reader live region */}
      <div aria-live="assertive" className="sr-only">
        {liveAnnouncement}
      </div>

      {/* Player HUD Header */}
      <header className="border-b border-white/10 bg-[#090b14]/90 backdrop-blur px-4 py-3">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${avatar.gradient} text-lg`}
            >
              {avatar.emoji}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm text-white truncate">
                {me?.nickname ?? dict.play.defaultPlayerName}
              </p>
              <p className="text-[11px] font-mono text-slate-400">
                {t(dict.play.pinPrefix, { pin: session.pin })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={dict.a11y.openSettingsAria}
              title={dict.a11y.openSettingsBtn}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-cyan-200 hover:border-cyan-400/50 hover:bg-white/10"
            >
              <Accessibility className="h-4 w-4 text-cyan-300" />
            </button>
            <LanguageSwitcher compact />
            {me && me.streak >= 2 && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-orange-500/20 border border-orange-400/30 px-2.5 py-1 text-xs font-bold text-orange-300">
                <Flame className="h-3.5 w-3.5 fill-orange-400" />
                {me.streak}
              </span>
            )}
            <span className="rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-3 py-1.5 font-mono text-sm font-extrabold text-cyan-300">
              {formatNumber(me?.score ?? 0)} {dict.common.pts}
            </span>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="flex-1 mx-auto w-full max-w-3xl px-4 py-6 flex flex-col justify-center"
      >
        {/* 1. LOBBY */}
        {session.status === 'LOBBY' && (
          <div className="rounded-3xl border border-white/10 bg-[#121629]/95 p-8 text-center space-y-5 shadow-2xl">
            <div
              className={`mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br ${avatar.gradient} text-5xl shadow-xl`}
            >
              {avatar.emoji}
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-bold text-emerald-300 mb-2">
                {dict.play.youreInBadge}
              </span>
              <h1 className="font-display text-3xl font-extrabold text-white">
                {me?.nickname ?? dict.play.readyToPlay}
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                {dict.play.hangTightPrefix}{' '}
                <strong className="text-white">{game.title}</strong>!
              </p>
            </div>
          </div>
        )}

        {/* 2. QUESTION INTRO */}
        {session.status === 'QUESTION_INTRO' && currentQuestion && (
          <div className="rounded-3xl border border-violet-400/30 bg-[#121629]/95 p-10 text-center space-y-4 shadow-2xl">
            <p className="font-mono text-sm font-bold text-cyan-300">
              {t(dict.host.questionCounter, {
                current: session.current_question_index + 1,
                total: game.questions.length,
              })}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              {dict.play.eyesReady}
            </h1>
            {currentQuestion.points_multiplier === 2 && (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950">
                <Zap className="h-4 w-4 fill-slate-950" />
                {dict.play.doublePointsRound}
              </span>
            )}
          </div>
        )}

        {/* 3. ACTIVE QUESTION */}
        {session.status === 'ACTIVE_QUESTION' && currentQuestion && (
          <div className="space-y-5">
            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-300">
                  {t(dict.host.questionCompact, {
                    current: session.current_question_index + 1,
                    total: game.questions.length,
                  })}
                </span>
                {effectiveTimeLimit === null ? (
                  <span className="inline-flex items-center gap-1 font-mono text-cyan-300">
                    <Clock className="h-3.5 w-3.5" />
                    {dict.a11y.untimedBadge}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-mono text-cyan-300">
                    <Clock className="h-3.5 w-3.5" />
                    {Math.ceil(secondsLeft)}s
                  </span>
                )}
              </div>
              {effectiveTimeLimit !== null && (
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      secondsLeft <= 5
                        ? 'bg-rose-500'
                        : 'bg-gradient-to-r from-violet-500 to-cyan-400'
                    }`}
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, (secondsLeft / effectiveTimeLimit) * 100)
                      )}%`,
                    }}
                  />
                </div>
              )}
            </div>

            {/* Question Prompt shown directly on player device with Read-Aloud */}
            <div className="rounded-2xl border border-white/10 bg-[#121629]/95 p-5 text-center space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                <ReadAloudText
                  text={currentQuestion.prompt}
                  autoPlay={prefs.autoReadAloud}
                />
              </h2>
              {currentQuestion.media_url && (
                <img
                  src={currentQuestion.media_url}
                  alt={currentQuestion.media_alt || dict.host.questionVisualAlt}
                  className="mx-auto max-h-44 rounded-xl object-contain"
                />
              )}
            </div>

            {submittedPayload ? (
              <div className="rounded-3xl border border-cyan-400/30 bg-cyan-500/10 p-8 text-center space-y-2">
                <p className="font-display text-2xl font-bold text-white">
                  {dict.play.answerLockedTitle}
                </p>
                <p className="text-sm text-cyan-200">
                  {dict.play.answerLockedSubtitle}
                </p>
              </div>
            ) : (
              <AnswerTiles
                question={currentQuestion}
                interactive={true}
                puzzleSeed={randomizeAnswers ? `${session.id}:${currentQuestion.id}` : currentQuestion.id}
                onSubmit={handleSubmitAnswer}
              />
            )}
          </div>
        )}

        {/* 4. QUESTION RESULT */}
        {session.status === 'QUESTION_RESULT' && currentQuestion && (
          <div className="space-y-5">
            <div
              className={`rounded-3xl border p-7 text-center space-y-3 shadow-2xl ${resultBannerClasses}`}
            >
              {myAnswer?.is_correct ? (
                <CheckCircle2
                  className={`mx-auto h-14 w-14 ${
                    prefs.cvdSafePalette ? 'text-sky-400' : 'text-emerald-400'
                  }`}
                />
              ) : (
                <XCircle
                  className={`mx-auto h-14 w-14 ${
                    prefs.cvdSafePalette ? 'text-amber-400' : 'text-rose-400'
                  }`}
                />
              )}

              <h1 className="font-display text-3xl font-extrabold text-white">
                {myAnswer
                  ? myAnswer.is_correct
                    ? dict.play.correctTitle
                    : dict.play.wrongTitle
                  : dict.play.timesUpTitle}
              </h1>

              {myAnswer?.is_correct && (
                <p
                  className={`font-mono text-2xl font-extrabold ${
                    prefs.cvdSafePalette ? 'text-sky-300' : 'text-emerald-300'
                  }`}
                >
                  {t(dict.play.pointsEarned, {
                    points: formatNumber(myAnswer.points_awarded),
                  })}
                </p>
              )}

              {myRank && (
                <p className="text-sm text-slate-300">
                  {dict.play.currentPlacePrefix}{' '}
                  <strong className="text-white">#{myRank}</strong> ·{' '}
                  {dict.play.totalLabel}{' '}
                  <strong className="text-cyan-300">
                    {formatNumber(me?.score ?? 0)}
                  </strong>
                </p>
              )}
            </div>

            <AnswerTiles
              question={currentQuestion}
              interactive={false}
              submittedPayload={submittedPayload}
              revealCorrect={true}
            />
          </div>
        )}

        {/* 5. LEADERBOARD */}
        {session.status === 'LEADERBOARD' && (
          <div className="space-y-4">
            {myRank && (
              <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-5 py-3.5 text-center text-sm font-semibold text-cyan-100">
                {t(dict.play.leaderboardStanding, {
                  rank: myRank,
                  score: formatNumber(me?.score ?? 0),
                })}
              </div>
            )}
            <LeaderboardView players={players} highlightPlayerId={playerId} limit={5} />
          </div>
        )}

        {/* 6. PODIUM / ENDED */}
        {(session.status === 'PODIUM' || session.status === 'ENDED') && (
          <div className="space-y-6">
            {myRank && (
              <div className="rounded-2xl border border-amber-400/40 bg-amber-500/15 px-5 py-4 text-center">
                <p className="font-display text-xl font-bold text-white">
                  {t(dict.play.finishedTitle, { rank: myRank })}
                </p>
                <p className="text-sm text-amber-200 mt-0.5">
                  {t(dict.play.finalSummary, {
                    score: formatNumber(me?.score ?? 0),
                    streak: me?.best_streak ?? 0,
                  })}
                </p>
              </div>
            )}
            <PodiumView players={players} highlightPlayerId={playerId} />
            <div className="flex justify-center">
              <Link
                href="/join"
                className="arcade-tile inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-3.5 text-sm font-bold text-white"
              >
                <Gamepad2 className="h-4 w-4" />
                {dict.play.joinAnotherGame}
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function PlayRoomPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-300">
          ...
        </div>
      }
    >
      <PlayRoomContent />
    </Suspense>
  );
}
