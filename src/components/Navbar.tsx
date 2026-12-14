'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Download, Gamepad2, LayoutDashboard, LogIn, LogOut, Zap } from 'lucide-react';
import { repository } from '@/lib/data/repository';
import { useInstallPrompt } from '@/components/PwaRegister';
import type { CreatorUser } from '@/types/game';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { canInstall, promptInstall } = useInstallPrompt();
  const [user, setUser] = useState<CreatorUser | null>(null);

  useEffect(() => {
    repository.getCurrentUser().then(setUser).catch(() => setUser(null));
  }, [pathname]);

  const handleSignOut = async () => {
    await repository.signOut();
    setUser(null);
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090b14]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 shadow-lg shadow-violet-600/30 transition group-hover:scale-105">
            <Zap className="h-5 w-5 text-yellow-300 fill-yellow-300" />
          </div>
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
            Brain<span className="text-cyan-400">Arcade</span>
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs sm:text-sm font-semibold text-cyan-300 transition hover:bg-cyan-500/25"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Install App</span>
            </button>
          )}

          <Link
            href="/join"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold transition ${
              pathname.startsWith('/join')
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            <span>Join PIN</span>
          </Link>

          {user ? (
            <>
              <Link
                href="/dashboard"
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold transition ${
                  pathname.startsWith('/dashboard') || pathname.startsWith('/studio')
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30'
                    : 'bg-white/10 text-white hover:bg-white/15'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Studio</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-2.5 py-2 text-xs sm:text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-md shadow-violet-600/30 transition hover:brightness-110"
            >
              <LogIn className="h-4 w-4" />
              <span>Creator Login</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
