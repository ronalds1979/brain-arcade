'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Accessibility,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  Gamepad2,
  HelpCircle,
  Keyboard,
  Laptop,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserPlus,
  WifiOff,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { useInstallPrompt } from '@/components/PwaRegister';
import { useAccessibility } from '@/lib/accessibility/AccessibilityProvider';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { MANUAL_CONTENT } from '@/lib/i18n/manualContent';

export default function ManualPage() {
  const { locale } = useI18n();
  const { setDrawerOpen } = useAccessibility();
  const { canInstall, promptInstall } = useInstallPrompt();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const content = MANUAL_CONTENT[locale] ?? MANUAL_CONTENT['en-US'];

  const handleCopyUrl = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Ignore clipboard failures in restricted browser contexts
    }
  };

  const quickNav = [
    { href: '#urls', label: content.navLabels.urls },
    { href: '#install', label: content.navLabels.install },
    { href: '#register', label: content.navLabels.register },
    { href: '#play', label: content.navLabels.play },
    { href: '#host', label: content.navLabels.host },
    { href: '#accessibility', label: content.navLabels.accessibility },
    { href: '#faq', label: content.navLabels.faq },
  ];

  return (
    <div className="min-h-screen bg-[#090b14] text-slate-100">
      <Navbar />

      <main
        id="main-content"
        className="mx-auto max-w-5xl px-4 py-8 sm:py-12 space-y-10"
      >
        {/* Hero */}
        <section className="rounded-3xl border border-white/15 bg-gradient-to-br from-violet-950/60 via-[#101428] to-cyan-950/40 p-6 sm:p-10 shadow-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-1.5 text-xs font-bold tracking-wide text-cyan-200">
            <BookOpen className="h-4 w-4" />
            <span>{content.heroBadge}</span>
          </div>

          <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            {content.title}
          </h1>
          <p className="mt-3 max-w-3xl text-base sm:text-lg text-slate-300 leading-relaxed">
            {content.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/join"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
            >
              <Gamepad2 className="h-4 w-4" />
              <span>{content.joinCta}</span>
            </Link>
            <Link
              href="/auth"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-violet-400/40 bg-violet-600/25 px-5 py-3 text-sm font-bold text-violet-100 transition hover:bg-violet-600/40"
            >
              <UserPlus className="h-4 w-4" />
              <span>{content.creatorCta}</span>
            </Link>
            {canInstall && (
              <button
                type="button"
                onClick={promptInstall}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/20 px-5 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-500/30"
              >
                <Download className="h-4 w-4" />
                <span>{content.install.installNowBtn}</span>
              </button>
            )}
          </div>

          {/* Section Jump Pills */}
          <nav
            aria-label={content.title}
            className="mt-7 flex flex-wrap gap-2 border-t border-white/10 pt-5"
          >
            {quickNav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[40px] items-center rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-200 transition hover:border-cyan-400/50 hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </section>

        {/* 1. Quick Access URLs */}
        <section
          id="urls"
          className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8"
        >
          <h2 className="font-display text-2xl font-bold text-white">
            {content.urls.heading}
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">{content.urls.subtitle}</p>

          <div className="mt-5 grid gap-3">
            {content.urls.entries.map((entry) => {
              const isCopied = copiedId === entry.id;
              return (
                <div
                  key={entry.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#090b14]/80 p-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white">{entry.title}</p>
                    <p className="mt-0.5 text-xs sm:text-sm font-mono text-cyan-300 break-all">
                      {entry.displayUrl}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{entry.audience}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(entry.id, entry.displayUrl)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                    >
                      {isCopied ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Copy className="h-4 w-4 text-cyan-300" />
                      )}
                      <span>{isCopied ? content.urls.copiedBtn : content.urls.copyBtn}</span>
                    </button>
                    <Link
                      href={entry.href}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-violet-600/80 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-violet-500"
                    >
                      <span>{content.urls.openBtn}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. Roles */}
        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-white">
            {content.roles.heading}
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-cyan-400/25 bg-[#090b14]/80 p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-white">{content.roles.playerTitle}</h3>
                <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-bold text-cyan-200">
                  {content.roles.playerBadge}
                </span>
              </div>
              <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                {content.roles.playerDesc}
              </p>
            </div>

            <div className="rounded-2xl border border-violet-400/25 bg-[#090b14]/80 p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-white">{content.roles.creatorTitle}</h3>
                <span className="rounded-full bg-violet-500/25 px-3 py-1 text-xs font-bold text-violet-200">
                  {content.roles.creatorBadge}
                </span>
              </div>
              <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                {content.roles.creatorDesc}
              </p>
            </div>
          </div>
        </section>

        {/* 3. Web & Mobile Setup (PWA) */}
        <section
          id="install"
          className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                {content.install.heading}
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">{content.install.subtitle}</p>
            </div>
            {canInstall && (
              <button
                type="button"
                onClick={promptInstall}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/20 px-4 py-2 text-sm font-bold text-cyan-200 transition hover:bg-cyan-500/30"
              >
                <Download className="h-4 w-4" />
                <span>{content.install.installNowBtn}</span>
              </button>
            )}
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {content.install.platforms.map((platform) => (
              <div
                key={platform.id}
                className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-5"
              >
                <div className="flex items-center gap-2 text-cyan-300">
                  {platform.id === 'desktop' ? (
                    <Laptop className="h-5 w-5 shrink-0" />
                  ) : (
                    <Smartphone className="h-5 w-5 shrink-0" />
                  )}
                  <h3 className="text-sm font-bold text-white">{platform.title}</h3>
                </div>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-300 leading-relaxed">
                  {platform.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 text-sm text-amber-100">
            <WifiOff className="h-5 w-5 shrink-0 text-amber-300 mt-0.5" />
            <div>
              <p className="font-bold">{content.install.offlineNoteTitle}</p>
              <p className="mt-0.5 text-amber-100/85">{content.install.offlineNoteBody}</p>
            </div>
          </div>
        </section>

        {/* 4. How to Register */}
        <section
          id="register"
          className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8"
        >
          <h2 className="font-display text-2xl font-bold text-white">
            {content.register.heading}
          </h2>

          <div className="mt-4 rounded-2xl border border-cyan-400/30 bg-cyan-500/10 p-4">
            <p className="text-sm font-bold text-cyan-200">
              {content.register.guestCalloutTitle}
            </p>
            <p className="mt-1 text-sm text-slate-200">{content.register.guestCalloutBody}</p>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-5">
              <h3 className="text-base font-bold text-white">{content.register.emailTitle}</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-300 leading-relaxed">
                {content.register.emailSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#090b14]/80 p-5 space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">{content.register.googleTitle}</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  {content.register.googleDesc}
                </p>
                <p className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-400">
                  {content.register.localDemoNote}
                </p>
              </div>
              <div>
                <Link
                  href="/auth"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>{content.register.goAuthBtn}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5. How to Play */}
        <section
          id="play"
          className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8 space-y-6"
        >
          <h2 className="font-display text-2xl font-bold text-white">
            {content.play.heading}
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-5">
              <h3 className="text-base font-bold text-cyan-300">
                {content.play.joinStepTitle}
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-300 leading-relaxed">
                {content.play.joinMethods.map((method, i) => (
                  <li key={i}>{method}</li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-5 space-y-3">
              <h3 className="text-base font-bold text-violet-300">
                {content.play.avatarStepTitle}
              </h3>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-300 leading-relaxed">
                {content.play.avatarSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
              <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-400">
                {content.play.kickedTip}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">{content.play.modesTitle}</h3>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {content.play.modes.map((mode) => (
                <div
                  key={mode.id}
                  className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-5 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <Play className="h-4 w-4 text-cyan-300" />
                    <h4 className="text-base font-bold text-white">{mode.title}</h4>
                  </div>
                  <p className="text-sm text-slate-300">{mode.detail}</p>
                  <p className="text-xs text-cyan-200">
                    <span className="font-bold">{content.play.mobileLabel}:</span> {mode.mobileTip}
                  </p>
                  <p className="text-xs text-violet-200">
                    <span className="font-bold">{content.play.desktopLabel}:</span> {mode.desktopTip}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-[#090b14]/80 p-5">
            <h3 className="text-base font-bold text-emerald-300">
              {content.play.scoringTitle}
            </h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-300 leading-relaxed">
              {content.play.scoringRules.map((rule, i) => (
                <li key={i}>{rule}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* 6. Create & Host */}
        <section
          id="host"
          className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8 space-y-6"
        >
          <h2 className="font-display text-2xl font-bold text-white">
            {content.host.heading}
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-5">
              <h3 className="text-base font-bold text-white">{content.host.dashboardTitle}</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-300 leading-relaxed">
                {content.host.dashboardItems.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-violet-300" />
                <h3 className="text-base font-bold text-white">{content.host.studioTitle}</h3>
              </div>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-300 leading-relaxed">
                {content.host.studioItems.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Live State Flow */}
          <div className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-5">
            <h3 className="text-base font-bold text-white">{content.host.liveFlowTitle}</h3>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {content.host.liveFlowStages.map((stage, idx) => (
                <div key={stage.code} className="flex items-center gap-2">
                  <div className="rounded-xl border border-violet-400/35 bg-violet-600/20 px-3 py-2">
                    <p className="text-[11px] font-mono font-bold text-cyan-300">
                      {stage.code}
                    </p>
                    <p className="text-xs font-semibold text-white">{stage.label}</p>
                  </div>
                  {idx < content.host.liveFlowStages.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-slate-500 shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-5">
              <h3 className="text-base font-bold text-white">
                {content.host.lobbyControlsTitle}
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-300 leading-relaxed">
                {content.host.lobbyControls.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-5">
              <h3 className="text-base font-bold text-cyan-300">{content.host.pacingTitle}</h3>
              <div className="mt-3 space-y-2.5">
                {content.host.pacingModes.map((pace) => (
                  <div
                    key={pace.id}
                    className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5"
                  >
                    <p className="text-sm font-bold text-white">{pace.name}</p>
                    <p className="text-xs text-slate-300">{pace.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Accessibility */}
        <section
          id="accessibility"
          className="scroll-mt-24 rounded-3xl border border-cyan-400/25 bg-white/[0.04] p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                {content.accessibility.heading}
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">
                {content.accessibility.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/20 px-4 py-2.5 text-sm font-bold text-cyan-100 transition hover:bg-cyan-500/30"
            >
              <Accessibility className="h-4 w-4 text-cyan-300" />
              <span>{content.accessibility.openDrawerBtn}</span>
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {content.accessibility.items.map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-4"
              >
                <p className="text-sm font-bold text-white">{item.name}</p>
                <p className="mt-1 text-xs sm:text-sm text-slate-300">{item.effect}</p>
                <p className="mt-1.5 text-xs font-semibold text-cyan-300">{item.bestFor}</p>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#090b14]/80 p-4 text-sm text-slate-200">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
            <p>{content.accessibility.screenReaderNote}</p>
          </div>
        </section>

        {/* 8. Web vs. Mobile & Shortcuts */}
        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-2xl font-bold text-white">
            {content.shortcuts.heading}
          </h2>

          <div>
            <h3 className="text-base font-bold text-white">
              {content.shortcuts.comparisonTitle}
            </h3>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead className="bg-white/10 text-xs uppercase tracking-wider text-slate-200">
                  <tr>
                    <th className="px-4 py-3">{content.shortcuts.aspectHeader}</th>
                    <th className="px-4 py-3">{content.shortcuts.desktopHeader}</th>
                    <th className="px-4 py-3">{content.shortcuts.mobileHeader}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 bg-[#090b14]/80">
                  {content.shortcuts.comparison.map((row) => (
                    <tr key={row.aspect}>
                      <td className="px-4 py-3 font-bold text-white">{row.aspect}</td>
                      <td className="px-4 py-3 text-slate-300">{row.desktop}</td>
                      <td className="px-4 py-3 text-slate-300">{row.mobile}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <Keyboard className="h-5 w-5 text-violet-300" />
              <h3 className="text-base font-bold text-white">{content.shortcuts.keysTitle}</h3>
            </div>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-[460px] border-collapse text-left text-sm">
                <thead className="bg-white/10 text-xs uppercase tracking-wider text-slate-200">
                  <tr>
                    <th className="px-4 py-3">{content.shortcuts.keyHeader}</th>
                    <th className="px-4 py-3">{content.shortcuts.actionHeader}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 bg-[#090b14]/80">
                  {content.shortcuts.keys.map((shortcut) => (
                    <tr key={shortcut.keys}>
                      <td className="px-4 py-3 font-mono font-bold text-cyan-300 whitespace-nowrap">
                        {shortcut.keys}
                      </td>
                      <td className="px-4 py-3 text-slate-300">{shortcut.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 9. FAQ */}
        <section
          id="faq"
          className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8"
        >
          <div className="flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-cyan-300" />
            <h2 className="font-display text-2xl font-bold text-white">
              {content.faq.heading}
            </h2>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {content.faq.items.map((item) => (
              <div
                key={item.question}
                className="rounded-2xl border border-white/10 bg-[#090b14]/80 p-5"
              >
                <h3 className="text-sm font-bold text-white">{item.question}</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
