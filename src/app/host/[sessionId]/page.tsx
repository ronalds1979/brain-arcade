'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import QRCode from 'qrcode';
import {
  Accessibility,
  ArrowRight,
  Bot,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Home,
  Play,
  RotateCcw,
  Shuffle,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { repository } from '@/lib/data/repository';
import { RoomChannel } from '@/lib/realtime/room-channel';
import { getNextState } from '@/lib/game/state-machine';
import { getDisplayQuestion } from '@/lib/game/pin';
import { buildAnswerDistribution, calculatePoints, gradeAnswer } from '@/lib/game/scoring';
import { getAvatarById, getRandomAvatar } from '@/lib/game/avatars';
import { soundFx } from '@/lib/audio/sound-fx';
import { CountdownRing } from '@/components/live/CountdownRing';
import { AnswerTiles } from '@/components/live/AnswerTiles';
import { ResultChart } from '@/components/live/ResultChart';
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

export default function HostRoomPage() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const { dict, t } = useI18n();
  const { prefs, setDrawerOpen } = useAccessibility();
  const sessionId = params.sessionId;

  const [session, setSession] = useState<GameSession | null>(null);
  const [game, setGame] = useState<GameWithQuestions | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [answers, setAnswers] = useState<PlayerAnswer[]>([]);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [muted, setMuted] = useState(false);
  const [introCount, setIntroCount] = useState(3);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [demoBotIds, setDemoBotIds] = useState<string[]>([]);

  const channelRef = useRef<RoomChannel | null>(null);
  const refreshRoomDataRef = useRef<((sessOverride?: GameSession) => Promise<void>) | null>(null);
  const advancingRef = useRef(false);

  const activePlayers = useMemo(
    () => players.filter((p) => !p.is_kicked),
    [players]
  );

  const timerPace: TimerPaceMode =
    (session?.settings?.timerPace as TimerPaceMode | undefined) ?? 'standard';
  const randomizeAnswers = Boolean(session?.settings?.randomizeAnswers);

  const currentQuestion = useMemo(() => {
    if (!game || !session) return null;
    const raw = game.questions[session.current_question_index] ?? null;
    if (!raw) return null;
    return getDisplayQuestion(raw, session.id, randomizeAnswers);
  }, [game, randomizeAnswers, session]);

  const effectiveTimeLimit = useMemo(() => {
    if (!currentQuestion) return null;
    return getEffectiveTimeLimit(currentQuestion.time_limit, timerPace);
  }, [currentQuestion, timerPace]);

  const joinUrl = useMemo(() => {
    if (typeof window === 'undefined' || !session) return '';
    const base =
      process.env.NEXT_PUBLIC_APP_URL?.trim() || window.location.origin;
    return `${base.replace(/\/$/, '')}/join?pin=${session.pin}`;
  }, [session]);

  useEffect(() => {
    setMuted(soundFx.isMuted());
  }, []);

  const refreshRoomData = useCallback(
    async (sessOverride?: GameSession) => {
      const sess = sessOverride ?? (await repository.getSessionById(sessionId));
      if (!sess) return;
      setSession(sess);

      const pList = await repository.listPlayers(sessionId);
      setPlayers(pList);

      if (game) {
        const q = game.questions[sess.current_question_index];
        if (q) {
          const ansList = await repository.listAnswersForQuestion(sessionId, q.id);
          setAnswers(ansList);
        }
      }
    },
    [game, sessionId]
  );

  // Initial load
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const sess = await repository.getSessionById(sessionId);
        if (!active) return;
        if (!sess) {
          setError(dict.host.notFound);
          setLoading(false);
          return;
        }
        setSession(sess);

        const loadedGame = await repository.getGameWithQuestions(sess.game_id);
        if (!active) return;
        setGame(loadedGame);

        const pList = await repository.listPlayers(sessionId);
        if (!active) return;
        setPlayers(pList);

        const q = loadedGame?.questions[sess.current_question_index];
        if (q) {
          const ansList = await repository.listAnswersForQuestion(sessionId, q.id);
          if (active) setAnswers(ansList);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : dict.host.loadError);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [dict.host.loadError, dict.host.notFound, sessionId]);

  // Generate QR code once joinUrl is ready
  useEffect(() => {
    if (!joinUrl) return;
    QRCode.toDataURL(joinUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#090b14', light: '#ffffff' },
    })
      .then(setQrDataUrl)
      .catch(() => undefined);
  }, [joinUrl]);

  useEffect(() => {
    refreshRoomDataRef.current = refreshRoomData;
  }, [refreshRoomData]);

  // Subscribe to realtime room channel
  // ⚡ Bolt: Keep refreshRoomData in a ref so the Realtime channel subscribes once per sessionId
  // instead of tearing down and re-subscribing when `game` finishes loading.
  useEffect(() => {
    if (!sessionId) return;
    const channel = new RoomChannel(sessionId, (event) => {
      if (event.type === 'player_joined') {
        soundFx.playJoin();
        setPlayers((prev) =>
          prev.some((p) => p.id === event.player.id)
            ? prev
            : [...prev, event.player]
        );
      } else if (event.type === 'player_kicked') {
        setPlayers((prev) =>
          prev.map((p) =>
            p.id === event.playerId ? { ...p, is_kicked: true } : p
          )
        );
      } else if (event.type === 'answer_submitted') {
        // ⚡ Bolt: Avoid firing repository.listPlayers() on every answer_submitted event
        // (triggered twice per player via broadcast + postgres_changes = ~60 queries/question in a 30-player room).
        // ACTIVE_QUESTION only needs answer counts, and transitionTo('QUESTION_RESULT') fetches fresh players before scores render.
        setAnswers((prev) =>
          prev.some((a) => a.id === event.answer.id)
            ? prev
            : [...prev, event.answer]
        );
      } else if (event.type === 'sync_refresh') {
        refreshRoomDataRef.current?.();
      }
    });
    channel.subscribe();
    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
      channelRef.current = null;
    };
  }, [sessionId]);

  // Transition helper
  const transitionTo = useCallback(
    async (
      nextStatus: GameSession['status'],
      nextQuestionIndex: number
    ) => {
      if (!session || advancingRef.current) return;
      advancingRef.current = true;
      try {
        const patch: Parameters<typeof repository.updateSessionState>[1] = {
          status: nextStatus,
          current_question_index: nextQuestionIndex,
          question_started_at:
            nextStatus === 'ACTIVE_QUESTION' ? new Date().toISOString() : null,
          ended_at: nextStatus === 'ENDED' ? new Date().toISOString() : null,
        };
        const updated = await repository.updateSessionState(session.id, patch);
        setSession(updated);

        if (nextStatus === 'QUESTION_INTRO' || nextStatus === 'ACTIVE_QUESTION') {
          setAnswers([]);
        }
        if (nextStatus === 'QUESTION_RESULT' && game) {
          const q = game.questions[nextQuestionIndex];
          if (q) {
            const [latestPlayers, latestAnswers] = await Promise.all([
              repository.listPlayers(session.id),
              repository.listAnswersForQuestion(session.id, q.id),
            ]);
            setPlayers(latestPlayers);
            setAnswers(latestAnswers);
          }
        }
        await channelRef.current?.emit({
          type: 'state_changed',
          session: updated,
        });
      } finally {
        advancingRef.current = false;
      }
    },
    [game, session]
  );

  const handlePaceChange = async (nextPace: TimerPaceMode) => {
    if (!session) return;
    triggerHaptic('tap', prefs.hapticsEnabled);
    const updated = await repository.updateSessionState(session.id, {
      settings: { ...session.settings, timerPace: nextPace },
    });
    setSession(updated);
    await channelRef.current?.emit({
      type: 'state_changed',
      session: updated,
    });
  };

  const handleRandomizeToggle = async () => {
    if (!session) return;
    triggerHaptic('tap', prefs.hapticsEnabled);
    const updated = await repository.updateSessionState(session.id, {
      settings: { ...session.settings, randomizeAnswers: !randomizeAnswers },
    });
    setSession(updated);
    await channelRef.current?.emit({
      type: 'state_changed',
      session: updated,
    });
  };

  const handleAdvance = useCallback(() => {
    if (!session || !game) return;
    const next = getNextState(
      session.status,
      session.current_question_index,
      game.questions.length
    );
    transitionTo(next.status, next.questionIndex);
  }, [game, session, transitionTo]);

  // QUESTION_INTRO 3-second countdown
  useEffect(() => {
    if (!session || session.status !== 'QUESTION_INTRO') return;
    setIntroCount(3);
    soundFx.playCountdownTick();
    if (game) {
      setLiveAnnouncement(
        t(dict.host.questionCounter, {
          current: session.current_question_index + 1,
          total: game.questions.length,
        })
      );
    }

    const t1 = setTimeout(() => {
      setIntroCount(2);
      soundFx.playCountdownTick();
    }, 1000);
    const t2 = setTimeout(() => {
      setIntroCount(1);
      soundFx.playCountdownTick();
    }, 2000);
    const t3 = setTimeout(() => {
      soundFx.playCountdownGo();
      transitionTo('ACTIVE_QUESTION', session.current_question_index);
    }, 3000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [
    dict.host.questionCounter,
    game,
    session?.current_question_index,
    session?.status,
    t,
    transitionTo,
  ]);

  // ACTIVE_QUESTION countdown timer (skipped if untimed)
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
    let lastUrgentTick = -1;
    let announced10 = false;

    const tick = () => {
      const elapsedSec = (Date.now() - startedMs) / 1000;
      const remaining = Math.max(0, totalSec - elapsedSec);
      setSecondsLeft(remaining);

      const ceilSec = Math.ceil(remaining);
      if (ceilSec === 10 && !announced10) {
        announced10 = true;
        setLiveAnnouncement(t(dict.a11y.secondsRemainingAnnounce, { sec: 10 }));
      }
      if (ceilSec <= 5 && ceilSec >= 1 && ceilSec !== lastUrgentTick) {
        lastUrgentTick = ceilSec;
        soundFx.playTimerUrgent();
        if (ceilSec === 5) {
          triggerHaptic('urgent', prefs.hapticsEnabled);
          setLiveAnnouncement(t(dict.a11y.secondsRemainingAnnounce, { sec: 5 }));
        }
      }

      if (remaining <= 0) {
        transitionTo('QUESTION_RESULT', session.current_question_index);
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
    session,
    session?.current_question_index,
    session?.question_started_at,
    session?.status,
    t,
    transitionTo,
  ]);

  // Auto-finish ACTIVE_QUESTION if all active players have answered
  useEffect(() => {
    if (!session || session.status !== 'ACTIVE_QUESTION' || !currentQuestion) return;
    if (activePlayers.length === 0) return;

    const answeredForCurrent = answers.filter(
      (a) => a.question_id === currentQuestion.id
    ).length;

    if (answeredForCurrent >= activePlayers.length) {
      const timer = setTimeout(() => {
        transitionTo('QUESTION_RESULT', session.current_question_index);
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [
    activePlayers.length,
    answers,
    currentQuestion,
    session,
    transitionTo,
  ]);

  // Demo bots auto-answer during ACTIVE_QUESTION so solo testers can simulate full lobbies
  useEffect(() => {
    if (
      !session ||
      session.status !== 'ACTIVE_QUESTION' ||
      !currentQuestion ||
      demoBotIds.length === 0
    ) {
      return;
    }

    const timers = demoBotIds.map((botId, idx) => {
      const delayMs = 1400 + idx * 900 + Math.floor(Math.random() * 1500);
      return setTimeout(async () => {
        const bot = activePlayers.find((p) => p.id === botId);
        if (!bot) return;

        let payload: AnswerPayload;
        if (currentQuestion.type === 'quiz' || currentQuestion.type === 'true_false') {
          const opts = currentQuestion.options;
          const pick = opts[Math.floor(Math.random() * opts.length)];
          payload = { optionId: pick.id };
        } else if (currentQuestion.type === 'puzzle') {
          const ids = currentQuestion.options.map((o) => o.id);
          const correct = Math.random() > 0.45;
          payload = { orderedIds: correct ? ids : [...ids].reverse() };
        } else {
          const accepted =
            (currentQuestion.correct_answer as { acceptedAnswers?: string[] })
              .acceptedAnswers ?? ['Answer'];
          payload = { text: Math.random() > 0.35 ? accepted[0] : 'Not sure' };
        }

        const isCorrect = gradeAnswer(currentQuestion, payload);
        const pts = calculatePoints({
          isCorrect,
          responseTimeMs: delayMs,
          timeLimitSec: effectiveTimeLimit ?? currentQuestion.time_limit,
          pointsMultiplier: currentQuestion.points_multiplier,
          currentStreak: bot.streak,
        });

        try {
          const saved = await repository.submitAnswer({
            sessionId: session.id,
            playerId: bot.id,
            questionId: currentQuestion.id,
            answerPayload: payload,
            isCorrect,
            responseTimeMs: delayMs,
            pointsAwarded: pts.pointsAwarded,
            newStreak: pts.newStreak,
          });
          setAnswers((prev) =>
            prev.some((a) => a.id === saved.id) ? prev : [...prev, saved]
          );
          const updatedPlayers = await repository.listPlayers(session.id);
          setPlayers(updatedPlayers);
        } catch {
          // Ignore duplicate submission if question ended
        }
      }, delayMs);
    });

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [activePlayers, currentQuestion, demoBotIds, effectiveTimeLimit, session]);

  const handleCopyJoinLink = async () => {
    if (!joinUrl) return;
    await navigator.clipboard.writeText(joinUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleMute = () => {
    const next = !muted;
    soundFx.setMuted(next);
    setMuted(next);
  };

  const handleKickPlayer = async (playerId: string) => {
    await repository.kickPlayer(playerId);
    setPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, is_kicked: true } : p))
    );
    await channelRef.current?.emit({ type: 'player_kicked', playerId });
  };

  const handleAddDemoBot = async () => {
    if (!session) return;
    const botNames = ['NovaBot', 'PixelRex', 'CyberAce', 'TurboWiz', 'QuizStar'];
    const used = new Set(players.map((p) => p.nickname));
    const name =
      botNames.find((n) => !used.has(n)) ?? `Bot-${players.length + 1}`;
    const avatar = getRandomAvatar();
    const res = await repository.joinSession(session.pin, name, avatar.id);
    soundFx.playJoin();
    setDemoBotIds((prev) => [...prev, res.player.id]);
    setPlayers((prev) => [...prev, res.player]);
    await channelRef.current?.emit({ type: 'player_joined', player: res.player });
  };

  const handleHostAgain = async () => {
    if (!session || !game) return;
    const nextSession = await repository.createSession(game.id, session.host_id);
    router.push(`/host/${nextSession.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-300">
        {dict.host.launching}
      </div>
    );
  }

  if (error || !session || !game) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-rose-300 text-lg">{error || dict.host.unavailable}</p>
        <Link
          href="/dashboard"
          className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white"
        >
          {dict.common.backToDashboard}
        </Link>
      </div>
    );
  }

  const distribution =
    currentQuestion && session.status === 'QUESTION_RESULT'
      ? buildAnswerDistribution(
          currentQuestion,
          answers.filter((a) => a.question_id === currentQuestion.id)
        )
      : [];

  const PACE_OPTIONS: Array<{ id: TimerPaceMode; label: string }> = [
    { id: 'standard', label: dict.a11y.paceStandard },
    { id: 'extended', label: dict.a11y.paceExtended },
    { id: 'relaxed', label: dict.a11y.paceRelaxed },
    { id: 'untimed', label: dict.a11y.paceUntimed },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Screen-reader live region */}
      <div aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </div>

      {/* Compact Host Header */}
      <header className="border-b border-white/10 bg-[#090b14]/90 backdrop-blur px-4 py-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white"
              title={dict.host.backToStudioTitle}
            >
              <Home className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <p className="text-xs text-slate-400 truncate">{game.title}</p>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-cyan-300">
                  {dict.host.pinLabel}
                </span>
                <span className="font-mono text-sm sm:text-base font-extrabold tracking-widest text-white">
                  {session.pin}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={dict.a11y.openSettingsAria}
              title={dict.a11y.openSettingsBtn}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-cyan-200 hover:border-cyan-400/50 hover:bg-white/10"
            >
              <Accessibility className="h-4 w-4 text-cyan-300" />
            </button>
            <LanguageSwitcher compact />
            <span className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-bold text-slate-200">
              <Users className="h-3.5 w-3.5 text-cyan-300" />
              {activePlayers.length}
            </span>
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? dict.host.unmuteAria : dict.host.muteAria}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
        {/* 1. LOBBY */}
        {session.status === 'LOBBY' && (
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Left: PIN & QR Join Box */}
            <div className="lg:col-span-5 rounded-3xl border border-cyan-400/30 bg-[#121629]/95 p-6 text-center shadow-2xl space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-cyan-300 mb-1">
                  {dict.host.joinInstruction}
                </p>
                <div className="rounded-2xl border border-white/10 bg-[#090b14] py-4 px-3">
                  <span className="font-mono text-5xl sm:text-6xl font-extrabold tracking-[0.18em] text-white">
                    {session.pin}
                  </span>
                </div>
              </div>

              {qrDataUrl && (
                <div className="mx-auto w-44 rounded-2xl bg-white p-2.5 shadow-lg">
                  <img
                    src={qrDataUrl}
                    alt={t(dict.host.qrAlt, { pin: session.pin })}
                    className="h-full w-full"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  type="button"
                  onClick={handleCopyJoinLink}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? dict.host.linkCopied : dict.host.copyJoinLink}
                </button>

                <a
                  href={`/join?pin=${session.pin}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {dict.host.openPlayerTab}
                </a>
              </div>

              {/* Inclusive Pacing Selector */}
              <div className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-4 text-left space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <Clock className="h-4 w-4" />
                  <span>{dict.a11y.paceTitle}</span>
                </div>
                <p className="text-xs text-slate-400">{dict.a11y.paceSubtitle}</p>
                <div className="grid grid-cols-2 gap-2">
                  {PACE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handlePaceChange(opt.id)}
                      className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        timerPace === opt.id
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Randomize Answer Choices Toggle */}
              <div className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-4 text-left flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                    <Shuffle className="h-3.5 w-3.5 shrink-0" />
                    <span>{dict.host.randomizeTitle}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 leading-snug">
                    {dict.host.randomizeSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={randomizeAnswers}
                  aria-label={dict.host.randomizeTitle}
                  onClick={handleRandomizeToggle}
                  className={`relative inline-flex h-12 w-16 shrink-0 items-center rounded-full border p-1 transition ${
                    randomizeAnswers
                      ? 'border-cyan-300 bg-cyan-500 justify-end'
                      : 'border-white/20 bg-white/10 justify-start'
                  }`}
                >
                  <span className="h-9 w-9 rounded-full bg-white shadow" />
                </button>
              </div>
            </div>

            {/* Right: Player Roster & Start */}
            <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-[#121629]/95 p-6 shadow-2xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {dict.host.waitingTitle}
                  </h1>
                  <p className="text-sm text-slate-400">
                    {t(dict.host.questionsReady, {
                      count: game.questions.length,
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddDemoBot}
                    className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                  >
                    <Bot className="h-4 w-4 text-violet-300" />
                    {dict.host.addDemoBot}
                  </button>

                  <button
                    type="button"
                    disabled={activePlayers.length === 0}
                    onClick={handleAdvance}
                    className="arcade-tile inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3 text-sm sm:text-base font-extrabold text-slate-950 disabled:opacity-40"
                  >
                    <Play className="h-4 w-4 fill-slate-950" />
                    {dict.host.startGame}
                  </button>
                </div>
              </div>

              {activePlayers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-[#090b14]/60 py-14 text-center space-y-2">
                  <p className="text-slate-300 font-semibold">
                    {dict.host.noPlayersYet}
                  </p>
                  <p className="text-xs text-slate-500">
                    {dict.host.sharePinHintPrefix}{' '}
                    <span className="font-mono text-cyan-300">{session.pin}</span>
                    {dict.host.sharePinHintSuffix}
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {activePlayers.map((p) => {
                    const av = getAvatarById(p.avatar);
                    return (
                      <div
                        key={p.id}
                        className="animate-pop-in flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#1a2038] pl-2.5 pr-1.5 py-1.5 shadow"
                      >
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${av.gradient} text-lg`}
                        >
                          {av.emoji}
                        </span>
                        <span className="font-bold text-sm text-white">
                          {p.nickname}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleKickPlayer(p.id)}
                          aria-label={t(dict.host.kickTitle, { nickname: p.nickname })}
                          title={t(dict.host.kickTitle, { nickname: p.nickname })}
                          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. QUESTION INTRO */}
        {session.status === 'QUESTION_INTRO' && currentQuestion && (
          <div className="mx-auto max-w-2xl py-14 text-center space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/20 px-4 py-1.5 text-sm font-bold text-violet-200">
              {t(dict.host.questionCounter, {
                current: session.current_question_index + 1,
                total: game.questions.length,
              })}
              {currentQuestion.points_multiplier === 2 &&
                ` · ${dict.host.doublePointsBadge}`}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
              {dict.host.getReady}
            </h1>
            <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full border-4 border-cyan-400 bg-cyan-500/15 shadow-2xl shadow-cyan-500/30">
              <span className="font-mono text-6xl font-extrabold text-cyan-300">
                {introCount}
              </span>
            </div>
          </div>
        )}

        {/* 3. ACTIVE QUESTION */}
        {session.status === 'ACTIVE_QUESTION' && currentQuestion && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="rounded-xl bg-white/10 px-3.5 py-1.5 font-mono text-sm font-bold text-white">
                  {t(dict.host.questionCompact, {
                    current: session.current_question_index + 1,
                    total: game.questions.length,
                  })}
                </span>
                {currentQuestion.points_multiplier === 2 && (
                  <span className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-950">
                    <Zap className="h-3.5 w-3.5 fill-slate-950" />
                    {dict.host.twoXPoints}
                  </span>
                )}
                {effectiveTimeLimit === null && (
                  <span className="rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-200">
                    {dict.a11y.untimedBadge}
                  </span>
                )}
                {randomizeAnswers && currentQuestion.type === 'quiz' && (
                  <span className="inline-flex items-center gap-1 rounded-xl border border-violet-400/35 bg-violet-500/15 px-3 py-1.5 text-xs font-bold text-violet-200">
                    <Shuffle className="h-3.5 w-3.5" />
                    {dict.host.randomizeOnBadge}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-2xl border border-white/10 bg-[#121629] px-4 py-2 text-center">
                  <p className="font-mono text-xl font-extrabold text-cyan-300">
                    {answers.filter((a) => a.question_id === currentQuestion.id).length} /{' '}
                    {activePlayers.length}
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    {dict.host.answeredLabel}
                  </p>
                </div>

                <CountdownRing
                  secondsLeft={secondsLeft}
                  totalSeconds={effectiveTimeLimit ?? currentQuestion.time_limit}
                  untimed={effectiveTimeLimit === null}
                />

                <button
                  type="button"
                  onClick={() =>
                    transitionTo('QUESTION_RESULT', session.current_question_index)
                  }
                  className="min-h-[48px] rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/15"
                >
                  {dict.host.endQuestionBtn}
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#121629]/95 p-6 sm:p-8 text-center space-y-5 shadow-2xl">
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-white leading-snug">
                <ReadAloudText
                  text={currentQuestion.prompt}
                  autoPlay={prefs.autoReadAloud}
                />
              </h1>
              {currentQuestion.media_url && (
                <img
                  src={currentQuestion.media_url}
                  alt={currentQuestion.media_alt || dict.host.questionVisualAlt}
                  className="mx-auto max-h-60 rounded-2xl border border-white/10 object-contain"
                />
              )}
            </div>

            <AnswerTiles
              question={currentQuestion}
              interactive={false}
              puzzleSeed={randomizeAnswers ? `${session.id}:${currentQuestion.id}` : currentQuestion.id}
            />
          </div>
        )}

        {/* 4. QUESTION RESULT */}
        {session.status === 'QUESTION_RESULT' && currentQuestion && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  {t(dict.host.questionResultsLabel, {
                    index: session.current_question_index + 1,
                  })}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {currentQuestion.prompt}
                </h1>
              </div>

              <button
                type="button"
                onClick={handleAdvance}
                className="arcade-tile inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 text-sm sm:text-base font-bold text-white"
              >
                <span>
                  {session.current_question_index >= game.questions.length - 1
                    ? dict.host.showFinalPodium
                    : dict.host.showLeaderboard}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <ResultChart items={distribution} />

            <AnswerTiles
              question={currentQuestion}
              interactive={false}
              revealCorrect={true}
            />
          </div>
        )}

        {/* 5. LEADERBOARD */}
        {session.status === 'LEADERBOARD' && (
          <div className="mx-auto max-w-2xl space-y-6">
            <LeaderboardView players={players} limit={5} />
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleAdvance}
                className="arcade-tile inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-8 py-4 text-base font-extrabold text-slate-950"
              >
                <span>{dict.host.nextQuestion}</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* 6. PODIUM / ENDED */}
        {(session.status === 'PODIUM' || session.status === 'ENDED') && (
          <div className="mx-auto max-w-3xl space-y-6">
            <PodiumView players={players} />
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleHostAgain}
                className="arcade-tile inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3.5 text-sm font-bold text-white"
              >
                <RotateCcw className="h-4 w-4" />
                {dict.host.hostAgain}
              </button>
              <Link
                href="/dashboard"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/15"
              >
                <Home className="h-4 w-4" />
                {dict.common.backToDashboard}
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
