'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckSquare,
  Gamepad2,
  Keyboard,
  ListOrdered,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { ModeBanner } from '@/components/ModeBanner';
import { useI18n } from '@/lib/i18n/I18nProvider';

export default function HomePage() {
  const router = useRouter();
  const { dict } = useI18n();
  const [pin, setPin] = useState('');

  const QUESTION_MODES = [
    {
      title: dict.home.modes.quizTitle,
      desc: dict.home.modes.quizDesc,
      icon: CheckSquare,
      accent: 'from-rose-500/20 to-rose-600/5 border-rose-400/30 text-rose-300',
    },
    {
      title: dict.home.modes.tfTitle,
      desc: dict.home.modes.tfDesc,
      icon: Zap,
      accent: 'from-blue-500/20 to-blue-600/5 border-blue-400/30 text-blue-300',
    },
    {
      title: dict.home.modes.puzzleTitle,
      desc: dict.home.modes.puzzleDesc,
      icon: ListOrdered,
      accent: 'from-amber-500/20 to-amber-600/5 border-amber-400/30 text-amber-300',
    },
    {
      title: dict.home.modes.typeTitle,
      desc: dict.home.modes.typeDesc,
      icon: Keyboard,
      accent: 'from-emerald-500/20 to-emerald-600/5 border-emerald-400/30 text-emerald-300',
    },
  ];

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pin.replace(/\D/g, '').slice(0, 6);
    if (cleaned.length === 6) {
      router.push(`/join?pin=${cleaned}`);
    } else {
      router.push('/join');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <ModeBanner />

      <main id="main-content" className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:py-16 space-y-16">
        {/* Hero */}
        <section className="grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/15 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-violet-200">
              <Sparkles className="h-4 w-4 text-cyan-300" />
              <span>{dict.home.freeBadge}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.06]">
              {dict.home.heroTitlePrefix}{' '}
              <span className="bg-gradient-to-r from-violet-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                {dict.home.heroTitleHighlight}
              </span>{' '}
              {dict.home.heroTitleSuffix}
            </h1>

            <p className="max-w-xl text-base sm:text-lg text-slate-300 leading-relaxed">
              {dict.home.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="arcade-tile inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3.5 text-base font-bold text-white"
              >
                <Zap className="h-5 w-5 text-yellow-300 fill-yellow-300" />
                {dict.home.openStudioCta}
              </Link>
              <Link
                href="/join"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-white/10"
              >
                <Gamepad2 className="h-5 w-5 text-cyan-300" />
                {dict.home.joinRoomCta}
              </Link>
            </div>
          </div>

          {/* Inline 6-Digit PIN Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-cyan-400/30 bg-[#121629]/95 p-6 sm:p-8 shadow-2xl shadow-cyan-500/10">
              <div className="flex items-center justify-between mb-4">
                <span className="font-display text-xl font-bold text-white">
                  {dict.home.pinCardTitle}
                </span>
                <span className="rounded-lg bg-cyan-500/15 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                  {dict.home.guestBadge}
                </span>
              </div>
              <p className="text-sm text-slate-400 mb-5">
                {dict.home.pinCardSubtitle}
              </p>

              <form onSubmit={handleJoin} className="space-y-4">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  aria-label={dict.home.pinInputAria}
                  className="w-full rounded-2xl border-2 border-white/15 bg-[#090b14] px-4 py-4 text-center font-mono text-3xl sm:text-4xl font-extrabold tracking-[0.28em] text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="arcade-tile flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-4 text-lg font-bold text-white"
                >
                  <span>{dict.home.enterArcadeBtn}</span>
                  <ArrowRight className="h-5 w-5" />
                </button>
              </form>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-violet-400" />
                  {dict.home.worksEverywhere}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  {dict.home.livePodium}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Question Modes */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {dict.home.modesHeading}
              </h2>
              <p className="text-slate-400 text-sm sm:text-base mt-1">
                {dict.home.modesSubheading}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUESTION_MODES.map((mode) => {
              const Icon = mode.icon;
              return (
                <div
                  key={mode.title}
                  className={`rounded-2xl border bg-gradient-to-b p-5 ${mode.accent}`}
                >
                  <Icon className="h-7 w-7 mb-3" />
                  <h3 className="font-display text-lg font-bold text-white mb-1.5">
                    {mode.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {mode.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
