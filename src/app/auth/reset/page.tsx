'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KeyRound, Lock } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { ModeBanner } from '@/components/ModeBanner';
import { repository } from '@/lib/data/repository';
import { useI18n } from '@/lib/i18n/I18nProvider';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { dict } = useI18n();
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    repository
      .getCurrentUser()
      .then((user) => {
        if (!active) return;
        setHasSession(Boolean(user));
        setCheckingSession(false);
      })
      .catch(() => {
        if (!active) return;
        setHasSession(false);
        setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (newPassword !== confirmPassword) {
      setError(dict.auth.passwordMismatchError);
      return;
    }

    setLoading(true);
    try {
      await repository.updatePassword(newPassword);
      setNotice(dict.auth.passwordUpdatedNotice);
      window.setTimeout(() => {
        router.replace('/dashboard');
      }, 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.auth.genericAuthError);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <ModeBanner />

      <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121629]/95 p-6 sm:p-8 shadow-2xl">
          <div className="text-center mb-6">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 shadow-lg shadow-violet-600/30">
              <KeyRound className="h-6 w-6 text-white" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              {dict.auth.newPasswordTitle}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {dict.auth.newPasswordSubtitle}
            </p>
          </div>

          {checkingSession ? (
            <p className="text-center text-sm text-slate-400 py-6">
              {dict.common.loading}
            </p>
          ) : !hasSession ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
                {dict.auth.resetLinkInvalidError}
              </div>
              <Link
                href="/auth"
                className="arcade-tile flex w-full min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-bold text-white"
              >
                {dict.auth.requestNewLinkBtn}
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
                  {error}
                </div>
              )}

              {notice && (
                <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-200">
                  {notice}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    {dict.auth.newPasswordLabel}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-white/15 bg-[#090b14] pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    {dict.auth.confirmPasswordLabel}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-white/15 bg-[#090b14] pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || Boolean(notice)}
                  className="arcade-tile w-full min-h-[44px] rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3.5 text-sm font-bold text-white disabled:opacity-50"
                >
                  {loading ? dict.common.pleaseWait : dict.auth.updatePasswordBtn}
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
