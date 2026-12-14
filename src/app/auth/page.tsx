'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Chrome, Lock, Mail, Sparkles, User, Zap } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { ModeBanner } from '@/components/ModeBanner';
import { repository } from '@/lib/data/repository';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { useI18n } from '@/lib/i18n/I18nProvider';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict } = useI18n();
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const cloudMode = isSupabaseConfigured();
  const queryError = searchParams.get('error');
  const queryConfirmed = searchParams.get('confirmed');

  useEffect(() => {
    repository.getCurrentUser().then((user) => {
      if (user) router.replace('/dashboard');
    });
  }, [router]);

  const activeError =
    error ??
    (queryError === 'oauth_callback_failed'
      ? dict.auth.callbackFailedError
      : queryError === 'reset_link_invalid'
      ? dict.auth.resetLinkInvalidError
      : queryError
      ? dict.auth.genericAuthError
      : null);

  const activeNotice =
    notice ?? (queryConfirmed === '1' ? dict.auth.emailVerifiedNotice : null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      if (mode === 'reset') {
        await repository.requestPasswordReset(email);
        setNotice(dict.auth.resetEmailSentNotice);
      } else if (mode === 'signin') {
        await repository.signInWithEmail(email, password);
        router.push('/dashboard');
      } else {
        const res = await repository.signUpWithEmail(email, password, displayName);
        if (res.alreadyRegistered) {
          setMode('signin');
          setPassword('');
          setError(dict.auth.alreadyRegisteredError);
        } else if (res.needsConfirmation) {
          setNotice(dict.auth.checkEmailNotice);
        } else {
          router.push('/dashboard');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.auth.genericAuthError);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await repository.signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.auth.googleFailedError);
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    await repository.signInDemo();
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <ModeBanner />

      <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121629]/95 p-6 sm:p-8 shadow-2xl">
          <div className="text-center mb-6">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 shadow-lg shadow-violet-600/30">
              <Zap className="h-6 w-6 text-yellow-300 fill-yellow-300" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              {dict.auth.title}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {dict.auth.subtitle}
            </p>
          </div>

          {!cloudMode && (
            <div className="mb-6 rounded-2xl border border-cyan-400/30 bg-cyan-500/10 p-4">
              <p className="text-xs text-cyan-200 mb-3 leading-relaxed">
                {dict.auth.demoDescPrefix} <strong>{dict.auth.demoDescStrong}</strong>
                {dict.auth.demoDescSuffix}
              </p>
              <button
                type="button"
                onClick={handleDemo}
                disabled={loading}
                className="arcade-tile flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-4 py-3 text-sm font-bold text-white"
              >
                <Sparkles className="h-4 w-4" />
                {dict.auth.enterDemoBtn}
              </button>
            </div>
          )}

          {mode === 'reset' ? (
            <div className="mb-5">
              <h2 className="text-lg font-bold text-white">{dict.auth.resetRequestTitle}</h2>
              <p className="mt-1 text-sm text-slate-400">{dict.auth.resetRequestSubtitle}</p>
            </div>
          ) : (
          <div className="mb-5 grid grid-cols-2 rounded-xl bg-[#090b14] p-1 border border-white/10">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError(null);
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'signin'
                  ? 'bg-violet-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {dict.auth.signInTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'signup'
                  ? 'bg-violet-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {dict.auth.signUpTab}
            </button>
          </div>
          )}

          {activeError && (
            <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
              {activeError}
            </div>
          )}

          {activeNotice && (
            <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-200">
              {activeNotice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  {dict.auth.displayNameLabel}
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={dict.auth.displayNamePlaceholder}
                    className="w-full rounded-xl border border-white/15 bg-[#090b14] pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                {dict.auth.emailLabel}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={dict.auth.emailPlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-[#090b14] pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                />
              </div>
            </div>

            {mode !== 'reset' && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                {dict.auth.passwordLabel}
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/15 bg-[#090b14] pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                />
              </div>
              {mode === 'signin' && cloudMode && (
                <div className="mt-2 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setError(null);
                      setNotice(null);
                    }}
                    className="min-h-[32px] text-xs font-semibold text-cyan-300 underline-offset-2 hover:underline"
                  >
                    {dict.auth.forgotPasswordLink}
                  </button>
                </div>
              )}
            </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="arcade-tile w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3.5 text-sm font-bold text-white disabled:opacity-50"
            >
              {loading
                ? dict.common.pleaseWait
                : mode === 'reset'
                ? dict.auth.sendResetLinkBtn
                : mode === 'signin'
                ? dict.auth.signInSubmit
                : dict.auth.signUpSubmit}
            </button>

            {mode === 'reset' && (
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                  setNotice(null);
                }}
                className="w-full min-h-[44px] rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
              >
                {dict.auth.backToSignIn}
              </button>
            )}
          </form>

          {cloudMode && mode !== 'reset' && (
            <>
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-xs uppercase text-slate-500">{dict.auth.orDivider}</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Chrome className="h-4 w-4 text-cyan-300" />
                {dict.auth.continueGoogle}
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-400">
          ...
        </div>
      }
    >
      <AuthContent />
    </Suspense>
  );
}
