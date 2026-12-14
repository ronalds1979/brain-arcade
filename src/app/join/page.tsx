'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Gamepad2, RefreshCw } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { ModeBanner } from '@/components/ModeBanner';
import { repository } from '@/lib/data/repository';
import { ARCADE_AVATARS, getRandomAvatar } from '@/lib/game/avatars';
import { useI18n } from '@/lib/i18n/I18nProvider';

function JoinFormContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { dict } = useI18n();

  const [pin, setPin] = useState(
    (searchParams.get('pin') ?? '').replace(/\D/g, '').slice(0, 6)
  );
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState(() => getRandomAvatar());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cycleAvatar = () => {
    const idx = ARCADE_AVATARS.findIndex((a) => a.id === avatar.id);
    setAvatar(ARCADE_AVATARS[(idx + 1) % ARCADE_AVATARS.length]);
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (pin.length !== 6) {
      setError(dict.join.invalidPinError);
      return;
    }
    if (!nickname.trim()) {
      setError(dict.join.missingNickError);
      return;
    }

    setLoading(true);
    try {
      const { session, player } = await repository.joinSession(
        pin,
        nickname.trim(),
        avatar.id
      );
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(
          `brain-arcade-player-${session.id}`,
          JSON.stringify(player)
        );
      }
      router.push(`/play/${session.id}?playerId=${player.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.join.joinError);
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-cyan-400/30 bg-[#121629]/95 p-6 sm:p-8 shadow-2xl">
      <div className="text-center mb-6">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/30">
          <Gamepad2 className="h-6 w-6 text-white" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          {dict.join.title}
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {dict.join.subtitle}
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={handleJoin} className="space-y-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            {dict.join.pinLabel}
          </label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            required
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            className="w-full rounded-2xl border-2 border-white/15 bg-[#090b14] px-4 py-3.5 text-center font-mono text-3xl font-extrabold tracking-[0.26em] text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        {/* Avatar Picker */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#090b14] p-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${avatar.gradient} text-2xl shadow-lg`}
            >
              {avatar.emoji}
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">
                {dict.join.avatarLabel}
              </p>
              <p className="font-bold text-sm text-white">{avatar.label}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={cycleAvatar}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-cyan-300 hover:bg-white/10"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {dict.join.swapBtn}
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            {dict.join.nicknameLabel}
          </label>
          <input
            type="text"
            required
            maxLength={20}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder={dict.join.nicknamePlaceholder}
            className="w-full rounded-2xl border border-white/15 bg-[#090b14] px-4 py-3.5 text-base font-bold text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="arcade-tile flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-4 text-lg font-extrabold text-white disabled:opacity-50"
        >
          <span>{loading ? dict.join.joiningBtn : dict.join.enterBtn}</span>
          <ArrowRight className="h-5 w-5" />
        </button>
      </form>
    </div>
  );
}

export default function JoinPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <ModeBanner />
      <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-10">
        <Suspense
          fallback={
            <div className="text-slate-400">...</div>
          }
        >
          <JoinFormContent />
        </Suspense>
      </main>
    </div>
  );
}
