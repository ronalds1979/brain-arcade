'use client';

import { Flame, Trophy } from 'lucide-react';
import { getAvatarById } from '@/lib/game/avatars';
import { rankPlayers } from '@/lib/game/scoring';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { Player } from '@/types/game';

interface LeaderboardViewProps {
  players: Player[];
  highlightPlayerId?: string;
  limit?: number;
}

export function LeaderboardView({
  players,
  highlightPlayerId,
  limit = 5,
}: LeaderboardViewProps) {
  const { dict, t, formatNumber } = useI18n();
  const ranked = rankPlayers(players).slice(0, limit);

  return (
    <div className="rounded-3xl border border-white/10 bg-[#121629]/95 p-5 sm:p-7 shadow-2xl">
      <div className="flex items-center justify-center gap-2.5 mb-6">
        <Trophy className="h-6 w-6 text-amber-400" />
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
          {dict.live.topPlayers}
        </h2>
      </div>

      {ranked.length === 0 ? (
        <p className="text-center text-slate-400 py-6">{dict.live.noActivePlayers}</p>
      ) : (
        <div className="space-y-3">
          {ranked.map((player, idx) => {
            const avatar = getAvatarById(player.avatar);
            const isMe = player.id === highlightPlayerId;
            return (
              <div
                key={player.id}
                style={{ animationDelay: `${idx * 65}ms` }}
                className={`animate-pop-in flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 ${
                  isMe
                    ? 'border-cyan-400 bg-cyan-500/15 shadow-lg shadow-cyan-500/15'
                    : idx === 0
                    ? 'border-amber-400/50 bg-amber-500/10'
                    : 'border-white/10 bg-[#1a2038]/80'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-base font-extrabold ${
                      idx === 0
                        ? 'bg-amber-400 text-slate-950'
                        : idx === 1
                        ? 'bg-slate-200 text-slate-900'
                        : idx === 2
                        ? 'bg-amber-700 text-amber-100'
                        : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {player.rank}
                  </span>
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${avatar.gradient} text-xl shadow`}
                  >
                    {avatar.emoji}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">
                      {player.nickname} {isMe ? dict.live.youSuffix : ''}
                    </p>
                    {player.streak >= 2 && (
                      <p className="inline-flex items-center gap-1 text-xs font-semibold text-orange-300">
                        <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-400" />
                        {t(dict.live.streakCount, { count: player.streak })}
                      </p>
                    )}
                  </div>
                </div>

                <span className="font-mono text-lg sm:text-xl font-extrabold text-cyan-300 shrink-0">
                  {formatNumber(player.score)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
