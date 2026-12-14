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

const QUESTION_MODES = [
  {
    title: 'Classic Quiz',
    desc: '2–4 neon answer tiles with instant speed-based scoring.',
    icon: CheckSquare,
    accent: 'from-rose-500/20 to-rose-600/5 border-rose-400/30 text-rose-300',
  },
  {
    title: 'True / False',
    desc: 'Lightning-fast binary showdowns to keep momentum high.',
    icon: Zap,
    accent: 'from-blue-500/20 to-blue-600/5 border-blue-400/30 text-blue-300',
  },
  {
    title: 'Puzzle Ordering',
    desc: 'Arrange timelines, ranks, or logic steps in exact sequence.',
    icon: ListOrdered,
    accent: 'from-amber-500/20 to-amber-600/5 border-amber-400/30 text-amber-300',
  },
  {
    title: 'Type Answer',
    desc: 'Short-answer trivia with smart whitespace & case matching.',
    icon: Keyboard,
    accent: 'from-emerald-500/20 to-emerald-600/5 border-emerald-400/30 text-emerald-300',
  },
];

export default function HomePage() {
  const router = useRouter();
  const [pin, setPin] = useState('');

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

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:py-16 space-y-16">
        {/* Hero */}
        <section className="grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/15 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-violet-200">
              <Sparkles className="h-4 w-4 text-cyan-300" />
              <span>100% Free Core Features · No Participant Limits</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.06]">
              Live Multiplayer{' '}
              <span className="bg-gradient-to-r from-violet-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                Quiz &amp; Puzzle
              </span>{' '}
              Arena
            </h1>

            <p className="max-w-xl text-base sm:text-lg text-slate-300 leading-relaxed">
              Build interactive quizzes, timelines, and trivia in minutes—or generate them with AI—and launch a live room where players join instantly with a 6-digit PIN.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="arcade-tile inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3.5 text-base font-bold text-white"
              >
                <Zap className="h-5 w-5 text-yellow-300 fill-yellow-300" />
                Open Creator Studio
              </Link>
              <Link
                href="/join"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-white/10"
              >
                <Gamepad2 className="h-5 w-5 text-cyan-300" />
                Join a Room
              </Link>
            </div>
          </div>

          {/* Inline 6-Digit PIN Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-cyan-400/30 bg-[#121629]/95 p-6 sm:p-8 shadow-2xl shadow-cyan-500/10">
              <div className="flex items-center justify-between mb-4">
                <span className="font-display text-xl font-bold text-white">
                  Jump Into a Game
                </span>
                <span className="rounded-lg bg-cyan-500/15 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                  Guest Mode
                </span>
              </div>
              <p className="text-sm text-slate-400 mb-5">
                No account required for players. Enter your host&apos;s 6-digit Game PIN below:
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
                  aria-label="6-digit Game PIN"
                  className="w-full rounded-2xl border-2 border-white/15 bg-[#090b14] px-4 py-4 text-center font-mono text-3xl sm:text-4xl font-extrabold tracking-[0.28em] text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="arcade-tile flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-4 text-lg font-bold text-white"
                >
                  <span>Enter Arcade Room</span>
                  <ArrowRight className="h-5 w-5" />
                </button>
              </form>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-violet-400" />
                  Works on any phone or desktop
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  Live Podium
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
                4 Interactive Game Modes
              </h2>
              <p className="text-slate-400 text-sm sm:text-base mt-1">
                Every question type is free—mix quizzes, binary rapid-fire, sequence puzzles, and short answers.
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
