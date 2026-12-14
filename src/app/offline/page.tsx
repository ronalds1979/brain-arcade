import Link from 'next/link';
import { WifiOff, Zap } from 'lucide-react';

export default function OfflinePage() {
  return (
    <main className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121629]/90 p-8 text-center shadow-2xl">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-600/20 border border-violet-500/40 text-violet-300">
          <WifiOff className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-bold text-white mb-2">
          You&apos;re Offline
        </h1>
        <p className="text-slate-300 text-sm leading-relaxed mb-6">
          BrainArcade needs an internet connection to sync live multiplayer rooms and real-time leaderboards. Reconnect and jump right back in!
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:brightness-110"
        >
          <Zap className="h-4 w-4" />
          Try Reconnecting
        </Link>
      </div>
    </main>
  );
}
