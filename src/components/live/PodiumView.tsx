'use client';

import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Award, Crown, Sparkles } from 'lucide-react';
import { getAvatarById } from '@/lib/game/avatars';
import { rankPlayers } from '@/lib/game/scoring';
import { soundFx } from '@/lib/audio/sound-fx';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useAccessibility } from '@/lib/accessibility/AccessibilityProvider';
import { triggerHaptic } from '@/lib/accessibility/haptics';
import type { Player } from '@/types/game';

interface PodiumViewProps {
  players: Player[];
  highlightPlayerId?: string;
}

export function PodiumView({ players, highlightPlayerId }: PodiumViewProps) {
  const { dict, formatNumber } = useI18n();
  const { prefs } = useAccessibility();
  const ranked = rankPlayers(players);
  const first = ranked[0];
  const second = ranked[1];
  const third = ranked[2];
  const rest = ranked.slice(3, 10);

  useEffect(() => {
    soundFx.playPodiumFanfare();
    triggerHaptic('podium', prefs.hapticsEnabled);

    if (prefs.reducedMotion) return;

    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
    });
    const timer = setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [prefs.hapticsEnabled, prefs.reducedMotion]);

  const renderStep = (
    player: (Player & { rank: number }) | undefined,
    place: 1 | 2 | 3,
    heightClass: string,
    accentClass: string,
    delayMs: number
  ) => {
    if (!player) {
      return <div className="flex-1" />;
    }
    const avatar = getAvatarById(player.avatar);
    const isMe = player.id === highlightPlayerId;

    return (
      <div
        className="animate-podium-rise flex flex-1 flex-col items-center justify-end"
        style={{ animationDelay: `${delayMs}ms` }}
      >
        <div className="mb-2 flex flex-col items-center text-center">
          {place === 1 && (
            <Crown className="mb-1 h-8 w-8 text-amber-300 fill-amber-300 drop-shadow" />
          )}
          <div
            className={`flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${avatar.gradient} text-3xl shadow-xl ${
              isMe ? 'ring-4 ring-cyan-300' : ''
            }`}
          >
            {avatar.emoji}
          </div>
          <p className="mt-2 font-display text-sm sm:text-base font-bold text-white max-w-[110px] truncate">
            {player.nickname}
          </p>
          <p className="font-mono text-xs sm:text-sm font-bold text-cyan-300">
            {formatNumber(player.score)} {dict.common.pts}
          </p>
        </div>
        <div
          className={`flex w-full items-start justify-center rounded-t-2xl border-t-2 pt-3 shadow-2xl ${heightClass} ${accentClass}`}
        >
          <span className="font-display text-2xl sm:text-4xl font-extrabold text-white/95">
            #{place}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-[#121629]/95 p-5 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-center gap-2 mb-6">
          <Sparkles className="h-6 w-6 text-amber-300" />
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-white">
            {dict.live.finalPodium}
          </h2>
        </div>

        {ranked.length === 0 ? (
          <p className="text-center text-slate-400 py-8">{dict.live.noPlayersCompleted}</p>
        ) : (
          <div className="mx-auto flex max-w-2xl items-end gap-3 sm:gap-5 pt-4">
            {renderStep(
              second,
              2,
              'h-28 sm:h-36',
              'border-slate-300/60 bg-gradient-to-b from-slate-400/35 to-slate-700/40',
              220
            )}
            {renderStep(
              first,
              1,
              'h-36 sm:h-48',
              'border-amber-300/80 bg-gradient-to-b from-amber-400/40 to-amber-700/40',
              420
            )}
            {renderStep(
              third,
              3,
              'h-20 sm:h-28',
              'border-orange-400/60 bg-gradient-to-b from-orange-500/30 to-orange-900/40',
              80
            )}
          </div>
        )}
      </div>

      {rest.length > 0 && (
        <div className="rounded-3xl border border-white/10 bg-[#121629]/90 p-5">
          <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-slate-300">
            <Award className="h-4 w-4 text-violet-400" />
            <span>{dict.live.finalStandings}</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {rest.map((p) => {
              const avatar = getAvatarById(p.avatar);
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
                    p.id === highlightPlayerId
                      ? 'border-cyan-400 bg-cyan-500/15'
                      : 'border-white/10 bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-sm font-bold text-slate-400">
                      #{p.rank}
                    </span>
                    <span>{avatar.emoji}</span>
                    <span className="font-semibold text-white truncate">{p.nickname}</span>
                  </div>
                  <span className="font-mono text-sm font-bold text-cyan-300">
                    {formatNumber(p.score)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
