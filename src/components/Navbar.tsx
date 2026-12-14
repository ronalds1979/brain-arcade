'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Accessibility, BookOpen, Download, Gamepad2, LayoutDashboard, LogIn, LogOut, Zap } from 'lucide-react';
import { repository } from '@/lib/data/repository';
import { useInstallPrompt } from '@/components/PwaRegister';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useAccessibility } from '@/lib/accessibility/AccessibilityProvider';
import type { CreatorUser } from '@/types/game';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { canInstall, promptInstall } = useInstallPrompt();
  const { dict } = useI18n();
  const { setDrawerOpen } = useAccessibility();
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
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 sm:gap-3 px-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 shadow-lg shadow-violet-600/30 transition group-hover:scale-105">
            <Zap className="h-5 w-5 text-yellow-300 fill-yellow-300" />
          </div>
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
            Brain<span className="text-cyan-400">Arcade</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={dict.a11y.openSettingsAria}
            title={dict.a11y.openSettingsBtn}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2.5 py-2 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400/50 hover:bg-white/10"
          >
            <Accessibility className="h-4 w-4 text-cyan-300" />
            <span className="hidden lg:inline">{dict.a11y.openSettingsBtn}</span>
          </button>

          <LanguageSwitcher compact />

          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs sm:text-sm font-semibold text-cyan-300 transition hover:bg-cyan-500/25"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">{dict.nav.installApp}</span>
            </button>
          )}

          <Link
            href="/manual"
            aria-label={dict.nav.manual}
            title={dict.nav.manual}
            className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold transition ${
              pathname.startsWith('/manual')
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden md:inline">{dict.nav.manual}</span>
          </Link>

          <Link
            href="/join"
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold transition ${
              pathname.startsWith('/join')
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            <span className="hidden xs:inline sm:inline">{dict.nav.joinPin}</span>
          </Link>

          {user ? (
            <>
              <Link
                href="/dashboard"
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold transition ${
                  pathname.startsWith('/dashboard') || pathname.startsWith('/studio')
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30'
                    : 'bg-white/10 text-white hover:bg-white/15'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>{dict.nav.studio}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                title={dict.nav.signOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-2.5 py-2 text-xs sm:text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden md:inline">{dict.nav.signOut}</span>
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-md shadow-violet-600/30 transition hover:brightness-110"
            >
              <LogIn className="h-4 w-4" />
              <span>{dict.nav.creatorLogin}</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
