import type { Metadata, Viewport } from 'next';
import './globals.css';
import { PwaRegister } from '@/components/PwaRegister';
import { I18nProvider } from '@/lib/i18n/I18nProvider';
import { AccessibilityProvider } from '@/lib/accessibility/AccessibilityProvider';
import { SkipLink } from '@/components/accessibility/SkipLink';
import { AccessibilityDrawer } from '@/components/accessibility/AccessibilityDrawer';
import { AccessibilityStatementModal } from '@/components/accessibility/AccessibilityStatementModal';

export const metadata: Metadata = {
  title: {
    default: 'BrainArcade — Live Multiplayer Trivia & Quizzes',
    template: '%s | BrainArcade',
  },
  description:
    'Free real-time multiplayer educational gaming platform. Create quizzes, puzzles, and trivia, and compete live via a 6-digit room PIN.',
  applicationName: 'BrainArcade',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'BrainArcade',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#7c3aed',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=JetBrains+Mono:wght@500;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen arcade-grid-bg text-slate-100 antialiased selection:bg-violet-500/40 selection:text-white">
        <I18nProvider>
          <AccessibilityProvider>
            <SkipLink />
            <PwaRegister />
            {children}
            <AccessibilityDrawer />
            <AccessibilityStatementModal />
          </AccessibilityProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
