# BrainArcade

A free, real-time multiplayer educational gaming platform (Progressive Web App) where creators build interactive quizzes, puzzles, and trivia, and players join live rooms via a 6-digit Game PIN from any phone, tablet, or desktop.

> **User Manual (Web & Mobile):** [English (US)](./docs/USER_MANUAL.md) · [Español (España)](./docs/USER_MANUAL.es-ES.md) · [Português (Brasil)](./docs/USER_MANUAL.pt-BR.md) — covers live URLs, Creator registration, PWA installation, gameplay, hosting, scoring, and accessibility settings.

## Features

- **4 Free Question Modes**
  - **Classic Quiz:** 2–4 neon answer tiles with geometric icons and speed-based scoring.
  - **True / False:** Rapid binary choice rounds.
  - **Puzzle Ordering:** Arrange 3–4 items in chronological or logical order.
  - **Type Answer:** Short-answer trivia with whitespace normalization and optional case sensitivity.
- **Live Multiplayer Engine**
  - 6-digit Game PIN + auto-generated QR code + instant join links.
  - Synchronized state machine: `LOBBY` → `QUESTION_INTRO` → `ACTIVE_QUESTION` → `QUESTION_RESULT` → `LEADERBOARD` → `PODIUM`.
  - Speed-scaled scoring (500–1,000 base points), `2x` Double Points rounds, and consecutive streak bonuses (up to +500).
  - Guest mode for players (no account required), arcade avatar picker, and host kick controls.
- **Creator Studio & AI Assist**
  - Create, edit, duplicate, delete, and reorder questions, or import 1-click starter templates.
  - **AI Question Generator** powered by Gemini (`@google/genai`, `gemini-4-hydrogen`) via `/api/ai/generate-questions`.
- **Zero-Config Local Arcade Mode + Supabase Cloud Mode**
  - Works immediately out of the box using `localStorage` + `BroadcastChannel` for cross-tab multiplayer testing.
  - Add Supabase keys to unlock full PostgreSQL persistence, Email/Password + Google OAuth, and cross-device Supabase Realtime sync.
- **Installable PWA**
  - Standalone `manifest.webmanifest`, custom neon-arcade icons, and offline fallback (`/offline`).

## Quick Start (Local Arcade Mode)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`:
1. Click **Open Creator Studio** → **Enter Local Arcade Studio (Instant Demo)**.
2. Click **Host Live** on any starter game.
3. Click **Open Player Tab** (or **+ Demo Bot**) to test live multiplayer sync across browser tabs.

## Enabling Supabase Cloud Sync & Auth

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql).
3. *(Optional)* In **Authentication → Providers**, enable **Google** and add `http://localhost:3000/auth/callback` (and your production URL) to Redirect URLs.
4. Copy `.env.example` to `.env.local` and fill in your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GEMINI_API_KEY=your-gemini-api-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm test` — Run Vitest unit tests (`scoring`, `gradeAnswer`, `state-machine`)
- `npm run typecheck` — Run TypeScript compiler check (`tsc --noEmit`)
