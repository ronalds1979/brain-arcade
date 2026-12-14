import type { Locale } from './types';

export interface ManualUrlEntry {
  id: string;
  title: string;
  href: string;
  displayUrl: string;
  audience: string;
}

export interface ManualPlatformGuide {
  id: 'desktop' | 'android' | 'ios';
  title: string;
  steps: string[];
}

export interface ManualGameModeGuide {
  id: 'quiz' | 'true_false' | 'puzzle' | 'type_answer';
  title: string;
  mobileTip: string;
  desktopTip: string;
  detail: string;
}

export interface ManualPacingMode {
  id: 'standard' | 'extended' | 'relaxed' | 'untimed';
  name: string;
  desc: string;
}

export interface ManualA11yFeature {
  name: string;
  effect: string;
  bestFor: string;
}

export interface ManualShortcut {
  keys: string;
  action: string;
}

export interface ManualPlatformComparison {
  aspect: string;
  desktop: string;
  mobile: string;
}

export interface ManualFaqItem {
  question: string;
  answer: string;
}

export interface ManualContent {
  heroBadge: string;
  title: string;
  subtitle: string;
  joinCta: string;
  creatorCta: string;
  navLabels: {
    urls: string;
    install: string;
    register: string;
    play: string;
    host: string;
    accessibility: string;
    faq: string;
  };
  urls: {
    heading: string;
    subtitle: string;
    copyBtn: string;
    copiedBtn: string;
    openBtn: string;
    entries: ManualUrlEntry[];
  };
  roles: {
    heading: string;
    playerTitle: string;
    playerBadge: string;
    playerDesc: string;
    creatorTitle: string;
    creatorBadge: string;
    creatorDesc: string;
  };
  install: {
    heading: string;
    subtitle: string;
    installNowBtn: string;
    offlineNoteTitle: string;
    offlineNoteBody: string;
    platforms: ManualPlatformGuide[];
  };
  register: {
    heading: string;
    guestCalloutTitle: string;
    guestCalloutBody: string;
    emailTitle: string;
    emailSteps: string[];
    googleTitle: string;
    googleDesc: string;
    localDemoNote: string;
    goAuthBtn: string;
  };
  play: {
    heading: string;
    joinStepTitle: string;
    joinMethods: string[];
    avatarStepTitle: string;
    avatarSteps: string[];
    kickedTip: string;
    modesTitle: string;
    mobileLabel: string;
    desktopLabel: string;
    modes: ManualGameModeGuide[];
    scoringTitle: string;
    scoringRules: string[];
  };
  host: {
    heading: string;
    dashboardTitle: string;
    dashboardItems: string[];
    studioTitle: string;
    studioItems: string[];
    liveFlowTitle: string;
    liveFlowStages: Array<{ code: string; label: string }>;
    lobbyControlsTitle: string;
    lobbyControls: string[];
    pacingTitle: string;
    pacingModes: ManualPacingMode[];
  };
  accessibility: {
    heading: string;
    subtitle: string;
    openDrawerBtn: string;
    screenReaderNote: string;
    items: ManualA11yFeature[];
  };
  shortcuts: {
    heading: string;
    comparisonTitle: string;
    aspectHeader: string;
    desktopHeader: string;
    mobileHeader: string;
    comparison: ManualPlatformComparison[];
    keysTitle: string;
    keyHeader: string;
    actionHeader: string;
    keys: ManualShortcut[];
  };
  faq: {
    heading: string;
    items: ManualFaqItem[];
  };
}

export const MANUAL_CONTENT: Record<Locale, ManualContent> = {
  'en-US': {
    heroBadge: 'Web & Mobile Guide · English (US)',
    title: 'BrainArcade User Manual',
    subtitle:
      'Everything players and hosts need to install BrainArcade, register as a creator, join with a 6-digit PIN, play all 4 modes, and customize accessibility on desktop or mobile.',
    joinCta: 'Join a Live Room (/join)',
    creatorCta: 'Register / Creator Login (/auth)',
    navLabels: {
      urls: 'Live URLs',
      install: 'Web & Mobile App',
      register: 'How to Register',
      play: 'How to Play',
      host: 'Create & Host',
      accessibility: 'Accessibility',
      faq: 'FAQ & Shortcuts',
    },
    urls: {
      heading: '1. Quick Access URLs (Web & Mobile)',
      subtitle: 'Bookmark or share these direct links with students, guests, and co-hosts.',
      copyBtn: 'Copy URL',
      copiedBtn: 'Copied!',
      openBtn: 'Open',
      entries: [
        {
          id: 'home',
          title: 'Home Page',
          href: '/',
          displayUrl: 'https://brain-arcade-lake.vercel.app',
          audience: 'Everyone — quick 6-digit PIN entry and feature overview.',
        },
        {
          id: 'join',
          title: 'Join a Live Room (PIN)',
          href: '/join',
          displayUrl: 'https://brain-arcade-lake.vercel.app/join',
          audience: 'Players (Guest Mode — no registration required).',
        },
        {
          id: 'auth',
          title: 'Register / Creator Login',
          href: '/auth',
          displayUrl: 'https://brain-arcade-lake.vercel.app/auth',
          audience: 'Creators & Hosts (Email/Password or Google sign-in).',
        },
        {
          id: 'dashboard',
          title: 'Creator Dashboard',
          href: '/dashboard',
          displayUrl: 'https://brain-arcade-lake.vercel.app/dashboard',
          audience: 'Signed-in Creators (create, edit, AI-generate & host quizzes).',
        },
        {
          id: 'manual',
          title: 'User Manual (This Page)',
          href: '/manual',
          displayUrl: 'https://brain-arcade-lake.vercel.app/manual',
          audience: 'Localized Web & Mobile guide in en-US, es-ES, and pt-BR.',
        },
      ],
    },
    roles: {
      heading: '2. Roles at a Glance',
      playerTitle: 'Player / Student',
      playerBadge: 'No Account Needed',
      playerDesc:
        'Join any live room with a 6-digit Game PIN or QR code, pick an arcade avatar and nickname, answer all 4 modes, and climb the live podium.',
      creatorTitle: 'Creator / Host',
      creatorBadge: 'Free Creator Account',
      creatorDesc:
        'Build quizzes manually or with Gemini AI Assist, import 1-click starter templates, run inclusivity checks, select timer pacing, and control live rounds.',
    },
    install: {
      heading: '3. Web & Mobile Setup (Browser + Installable PWA)',
      subtitle:
        'Play directly in any browser or install BrainArcade to your home screen for standalone full-screen gameplay.',
      installNowBtn: 'Install BrainArcade App',
      offlineNoteTitle: 'Internet Connection Required',
      offlineNoteBody:
        'Live rooms, PIN joining, and real-time leaderboards require an internet connection. If your network drops, BrainArcade shows the /offline screen with a Try Reconnecting button.',
      platforms: [
        {
          id: 'desktop',
          title: 'Desktop Web (Chrome, Edge, Safari, Firefox)',
          steps: [
            'Open https://brain-arcade-lake.vercel.app in your browser.',
            'Optional (Chrome / Edge): Click Install App in the top navigation bar (or the address-bar install icon) to open BrainArcade in its own standalone window.',
          ],
        },
        {
          id: 'android',
          title: 'Android Mobile (Chrome, Edge, Samsung Internet)',
          steps: [
            'Open https://brain-arcade-lake.vercel.app on your phone or tablet.',
            'Tap Install App in the top bar (when shown), or open the browser ⋮ menu and tap Add to Home screen / Install app.',
          ],
        },
        {
          id: 'ios',
          title: 'iPhone & iPad (iOS / iPadOS — Safari)',
          steps: [
            'Open https://brain-arcade-lake.vercel.app in Safari (iOS requires Safari for home-screen PWA installation).',
            'Tap Share (square with upward arrow) → Add to Home Screen → confirm BrainArcade → tap Add.',
          ],
        },
      ],
    },
    register: {
      heading: '4. How to Register & Sign In (Creators & Hosts)',
      guestCalloutTitle: 'Players Do Not Need an Account',
      guestCalloutBody:
        'Students and guests skip registration completely and go straight to https://brain-arcade-lake.vercel.app/join with a 6-digit PIN.',
      emailTitle: 'Option A — Email & Password Registration',
      emailSteps: [
        'Open https://brain-arcade-lake.vercel.app/auth (or click Creator Login in the top bar).',
        'Select the Create Account tab and fill in Display Name (e.g. Prof. Nova), Email, and Password.',
        'Click Create Creator Account, then open the confirmation link sent to your email inbox.',
        'Return to /auth, select Sign In, and click Sign In to Studio.',
      ],
      googleTitle: 'Option B — Continue with Google',
      googleDesc:
        'On /auth, tap Continue with Google and choose your Google account to jump straight into your Creator Dashboard (/dashboard).',
      localDemoNote:
        'Self-hosted / Local Arcade Mode without Supabase keys also shows Enter Local Arcade Studio (Instant Demo) on /auth.',
      goAuthBtn: 'Open Registration & Login Page',
    },
    play: {
      heading: '5. How to Play (Web & Mobile Players)',
      joinStepTitle: 'Join a Live Room (3 Ways)',
      joinMethods: [
        'Scan the QR code on the host screen with your phone camera (auto-fills the PIN).',
        'Tap or click the direct Join Link copied by the host.',
        'Open https://brain-arcade-lake.vercel.app/join (or the Home PIN card) and enter the 6-digit Game PIN.',
      ],
      avatarStepTitle: 'Pick Your Avatar & Nickname',
      avatarSteps: [
        'Tap Swap next to Arcade Avatar to cycle through built-in characters.',
        'Enter a classroom-friendly Nickname and tap Enter Game.',
        'When you see "You\'re in!" and "Ready to Play", verify your name on the host screen and wait for START GAME.',
      ],
      kickedTip:
        'If the host removes an inappropriate nickname, tap Return to Join Page on the Removed from Room screen and rejoin with a new name.',
      modesTitle: 'The 4 Interactive Question Modes',
      mobileLabel: 'Mobile',
      desktopLabel: 'Desktop Web',
      modes: [
        {
          id: 'quiz',
          title: 'Classic Quiz',
          mobileTip: 'Tap any large color + shape (▲ ◆ ● ■) + A–D tile.',
          desktopTip: 'Click a tile or press keyboard keys 1, 2, 3, or 4.',
          detail: '2–4 options with 1 correct answer and instant lock-in.',
        },
        {
          id: 'true_false',
          title: 'True / False',
          mobileTip: 'Tap True or False.',
          desktopTip: 'Click a tile or press T / V / 1 (True) or F / 2 (False).',
          detail: 'Fast binary showdown designed for high momentum.',
        },
        {
          id: 'puzzle',
          title: 'Puzzle Ordering',
          mobileTip: 'Use the 48×48 Up (↑) and Down (↓) buttons beside each card, then tap Lock In Sequence.',
          desktopTip: 'Click ↑/↓ or navigate with Tab + Enter, then press Lock In Sequence.',
          detail: 'Items arrive shuffled; sort them from 1 to the bottom in logical or chronological order.',
        },
        {
          id: 'type_answer',
          title: 'Type Answer',
          mobileTip: 'Type your answer on your keyboard and tap Submit Answer.',
          desktopTip: 'Type in the text box and press Submit Answer or Enter.',
          detail: 'Extra spaces are normalized automatically; capitalization only matters if Case-sensitive is enabled.',
        },
      ],
      scoringTitle: 'Scoring, Speed & Streak Bonuses',
      scoringRules: [
        'Speed-Scaled Base Points: Correct standard answers earn 500 to 1,000 base points (1,000 for instant responses; 500 right at the buzzer).',
        '2X Double Points Rounds: Base points double to 1,000–2,000 pts.',
        'Consecutive Streaks: Starting at 2 correct answers in a row (+100 pts), each consecutive win adds +100 pts up to a +500 pt cap (6+ streak).',
        'Wrong Answer or Time\'s Up: Awards 0 pts and resets your streak to 0. Untimed mode removes countdown pressure (∞).',
      ],
    },
    host: {
      heading: '6. How to Create & Host Games (Creators & Hosts)',
      dashboardTitle: 'Creator Dashboard (/dashboard)',
      dashboardItems: [
        '1-Click Starter Templates: Import ready-to-play educational quizzes instantly.',
        'Create Game or AI Quiz Generator: Start from scratch or let Gemini generate questions from a topic or pasted notes.',
        'Card Actions: Host Live, Edit, Duplicate, or Delete (click Confirm to permanently remove).',
      ],
      studioTitle: 'Creator Studio (/studio/[gameId])',
      studioItems: [
        'Set Game Title, Category, and Cover Color (shows accessible color names).',
        'Configure Question Mode, Timer, Points Multiplier (1x / 2x), Prompt, Image URL, and Image Alt-Text (Screen Readers).',
        'Use AI Assist (with 48×48 -/+ question count steppers, Easy/Medium/Hard, and mode filters) to append AI questions.',
        'Review Inclusivity Readiness (X/4 scorecard) and test tiles under Normal, Protanopia, Deuteranopia, Tritanopia, Grayscale, or Low Vision in Vision Preview.',
        'Click Save, then Host Live.',
      ],
      liveFlowTitle: 'Live Session State Flow (/host/[sessionId])',
      liveFlowStages: [
        { code: 'LOBBY', label: 'Wait & Pick Pacing' },
        { code: 'QUESTION_INTRO', label: '3s Get Ready' },
        { code: 'ACTIVE_QUESTION', label: 'Timer & Answers' },
        { code: 'QUESTION_RESULT', label: 'Chart & Solution' },
        { code: 'LEADERBOARD', label: 'Top 5 Standings' },
        { code: 'PODIUM', label: 'Final 1st–3rd' },
      ],
      lobbyControlsTitle: 'Host Lobby & Live Controls',
      lobbyControls: [
        'Share the 6-digit PIN, QR code, or Copy Join Link; test solo anytime with Open Player Tab or + Demo Bot.',
        'Click Kick beside any nickname to remove disruptive players, and toggle Sound Effects mute/unmute from the top bar.',
        'Advance rounds with START GAME, End Question, Show Leaderboard, Next Question, Show Final Podium, and Host Again.',
      ],
      pacingTitle: 'Inclusive Pacing Modes (Selected in Host Lobby)',
      pacingModes: [
        { id: 'standard', name: 'Standard (1x)', desc: 'Uses each question\'s exact configured timer.' },
        { id: 'extended', name: 'Extended (1.5x)', desc: 'Adds 50% extra time per question for reading aloud or typing.' },
        { id: 'relaxed', name: 'Relaxed (2x)', desc: 'Doubles every question timer.' },
        { id: 'untimed', name: 'Untimed (Host-Paced)', desc: 'No automatic timeout (∞); host advances manually with End Question.' },
      ],
    },
    accessibility: {
      heading: '7. Accessibility & Inclusive Features',
      subtitle:
        'Designed around WCAG 2.1 Level AA, EN 301 549, and the European Accessibility Act. Preferences persist automatically in your browser.',
      openDrawerBtn: 'Open Accessibility Settings',
      screenReaderNote:
        'Screen Readers & Touch: Includes Skip to main content (press Tab at the top), :focus-visible rings, aria-live phase/timer announcements, and full mobile pinch-to-zoom.',
      items: [
        {
          name: 'High-Contrast Mode (AAA)',
          effect: 'Pure black background (#000000) with crisp high-contrast borders.',
          bestFor: 'Low vision & bright screen glare',
        },
        {
          name: 'Color-Blind-Friendly Palette',
          effect: 'Okabe-Ito answer tiles (>= 4.5:1 across Protanopia/Deuteranopia/Tritanopia) + Blue/Amber banners.',
          bestFor: 'Color-vision deficiency',
        },
        {
          name: 'Dyslexia-Friendly Reading Mode',
          effect: 'Switches to Atkinson Hyperlegible with wider letter & line spacing.',
          bestFor: 'Dyslexia & visual crowding',
        },
        {
          name: 'Text Scale (100% / 125% / 150%)',
          effect: 'Scales text across all pages cleanly without blocking pinch-to-zoom.',
          bestFor: 'Low vision & large typography',
        },
        {
          name: 'Reduce Motion',
          effect: 'Disables pulsing timers, slide-ins, and confetti bursts (honors OS Reduced Motion).',
          bestFor: 'Vestibular comfort & focus',
        },
        {
          name: 'Auto Read Questions Aloud & Speed (0.8x–1.25x)',
          effect: 'Built-in Web Speech read-aloud with live word highlighting captions + Listen / Stop buttons.',
          bestFor: 'Blind/low-vision & auditory learners',
        },
        {
          name: 'Tactile Vibration Alerts',
          effect: 'Subtle vibration patterns on taps, results, and warnings on supported mobile devices.',
          bestFor: 'Non-visual mobile feedback',
        },
        {
          name: 'Keyboard Shortcut Hints',
          effect: 'Displays 1–4 and T/F keycap badges directly on answer tiles.',
          bestFor: 'Keyboard & switch access',
        },
      ],
    },
    shortcuts: {
      heading: '8. Web vs. Mobile & Keyboard Shortcuts',
      comparisonTitle: 'Desktop Web vs. Mobile Web / PWA',
      aspectHeader: 'Area',
      desktopHeader: 'Desktop Web',
      mobileHeader: 'Mobile Web & PWA',
      comparison: [
        {
          aspect: 'Best For',
          desktop: 'Host screen sharing / projectors & building large quizzes.',
          mobile: 'Player handheld controller & quick on-the-go hosting.',
        },
        {
          aspect: 'Controls',
          desktop: 'Mouse or 1–4, T/F, Tab + Enter keyboard shortcuts.',
          mobile: 'Full-width tiles, 48×48px steppers & optional haptics.',
        },
        {
          aspect: 'Installation',
          desktop: 'Install App button in Chrome / Edge.',
          mobile: 'Install App on Android or Share → Add to Home Screen on iOS Safari.',
        },
        {
          aspect: 'Zoom & Font',
          desktop: 'Browser zoom + Text Scale (100–150%).',
          mobile: 'Pinch-to-zoom enabled + Text Scale (100–150%).',
        },
      ],
      keysTitle: 'Live Play Keyboard Shortcuts',
      keyHeader: 'Key',
      actionHeader: 'Action',
      keys: [
        { keys: 'Tab / Shift + Tab', action: 'Navigate focus (1st Tab reveals Skip to main content; navigate puzzle cards)' },
        { keys: 'Enter / Space', action: 'Activate button, move Puzzle item Up/Down, or submit Type Answer' },
        { keys: '1, 2, 3, 4', action: 'Select options A, B, C, D in Classic Quiz' },
        { keys: 'T / V / 1 & F / 2', action: 'Select True or False in True / False mode' },
        { keys: 'Esc', action: 'Close Accessibility Settings or modal dialogs' },
      ],
    },
    faq: {
      heading: '9. Troubleshooting & FAQ',
      items: [
        {
          question: 'It says "Game room not found" when entering a PIN.',
          answer: 'Double-check all 6 digits and ask the host to confirm the live session is still open in the Lobby or active game.',
        },
        {
          question: 'My email confirmation link failed or expired.',
          answer: 'Go back to https://brain-arcade-lake.vercel.app/auth to sign up or sign in again, or tap Continue with Google. Check your spam folder if you do not see the email.',
        },
        {
          question: 'Why does "Install App" not show on my iPhone or iPad?',
          answer: 'iOS Safari does not display an automatic install banner button—tap Safari\'s Share icon and choose Add to Home Screen.',
        },
        {
          question: 'Why do sound effects or Read-Aloud audio not play on mobile?',
          answer: 'Mobile browsers often block audio until you tap once inside the app. Tap Listen on a question or unmute the host speaker icon, and check media volume.',
        },
        {
          question: 'Why does tactile vibration not trigger on my phone?',
          answer: 'The Web Vibration API works on supported Android browsers (Chrome/Edge/Firefox); iOS Safari restricts web vibration.',
        },
        {
          question: 'I see the "You\'re Offline" screen.',
          answer: 'Reconnect to Wi-Fi or mobile data and tap Try Reconnecting.',
        },
      ],
    },
  },
  'es-ES': {
    heroBadge: 'Guía Web y Móvil · Español (España)',
    title: 'Manual de Uso de BrainArcade',
    subtitle:
      'Todo lo necesario para instalar BrainArcade, registrarte como creador, entrar con un PIN de 6 dígitos, jugar los 4 modos y ajustar la accesibilidad en ordenador o móvil.',
    joinCta: 'Unirse a una Sala (/join)',
    creatorCta: 'Registro / Acceso Creadores (/auth)',
    navLabels: {
      urls: 'URLs Directas',
      install: 'App Web y Móvil',
      register: 'Cómo Registrarse',
      play: 'Cómo Jugar',
      host: 'Crear y Dirigir',
      accessibility: 'Accesibilidad',
      faq: 'Dudas y Atajos',
    },
    urls: {
      heading: '1. Enlaces Directos (URLs Web y Móvil)',
      subtitle: 'Guarda o comparte estas direcciones con tus alumnos, jugadores o coanfitriones.',
      copyBtn: 'Copiar URL',
      copiedBtn: '¡Copiada!',
      openBtn: 'Abrir',
      entries: [
        {
          id: 'home',
          title: 'Página Principal',
          href: '/',
          displayUrl: 'https://brain-arcade-lake.vercel.app',
          audience: 'Para todos — acceso rápido por PIN y resumen de modos.',
        },
        {
          id: 'join',
          title: 'Unirse a Sala en Vivo (PIN)',
          href: '/join',
          displayUrl: 'https://brain-arcade-lake.vercel.app/join',
          audience: 'Jugadores (Modo Invitado — sin necesidad de registro).',
        },
        {
          id: 'auth',
          title: 'Registro / Acceso Creadores',
          href: '/auth',
          displayUrl: 'https://brain-arcade-lake.vercel.app/auth',
          audience: 'Creadores y Anfitriones (correo electrónico o Google).',
        },
        {
          id: 'dashboard',
          title: 'Panel de Creador',
          href: '/dashboard',
          displayUrl: 'https://brain-arcade-lake.vercel.app/dashboard',
          audience: 'Creadores conectados (crear, editar, generar con IA y lanzar partidas).',
        },
        {
          id: 'manual',
          title: 'Manual de Uso (Esta Página)',
          href: '/manual',
          displayUrl: 'https://brain-arcade-lake.vercel.app/manual',
          audience: 'Guía Web y Móvil en español, inglés y portugués.',
        },
      ],
    },
    roles: {
      heading: '2. Perfiles de Usuario',
      playerTitle: 'Jugador / Alumno',
      playerBadge: 'Sin Cuenta Necesaria',
      playerDesc:
        'Entra en cualquier sala con un PIN de 6 dígitos o código QR, elige tu avatar y apodo, responde los 4 modos de juego y compite en el podio en vivo.',
      creatorTitle: 'Creador / Anfitrión',
      creatorBadge: 'Cuenta Gratuita de Creador',
      creatorDesc:
        'Crea juegos manualmente o con Asistente IA de Gemini, importa plantillas en 1 clic, revisa la preparación inclusiva y dirige salas en tiempo real.',
    },
    install: {
      heading: '3. Instalación Web y Móvil (Navegador + App PWA)',
      subtitle:
        'Juega directamente en cualquier navegador o instala BrainArcade en tu pantalla de inicio a pantalla completa.',
      installNowBtn: 'Instalar App BrainArcade',
      offlineNoteTitle: 'Conexión a Internet Necesaria',
      offlineNoteBody:
        'Las salas en directo, el acceso con PIN y las clasificaciones en vivo requieren internet. Si pierdes la conexión verás la pantalla /offline con el botón Reintentar conexión.',
      platforms: [
        {
          id: 'desktop',
          title: 'Web de Escritorio (Chrome, Edge, Safari, Firefox)',
          steps: [
            'Abre https://brain-arcade-lake.vercel.app en tu navegador.',
            'Opcional (Chrome / Edge): Pulsa Instalar App en la barra superior (o el icono de instalación en la barra de direcciones) para abrir BrainArcade en ventana propia.',
          ],
        },
        {
          id: 'android',
          title: 'Móvil Android (Chrome, Edge, Samsung Internet)',
          steps: [
            'Abre https://brain-arcade-lake.vercel.app en tu móvil o tableta.',
            'Toca Instalar App en la barra superior (si aparece), o abre el menú ⋮ del navegador y elige Añadir a pantalla de inicio / Instalar aplicación.',
          ],
        },
        {
          id: 'ios',
          title: 'iPhone y iPad (iOS / iPadOS — Safari)',
          steps: [
            'Abre https://brain-arcade-lake.vercel.app en Safari (en iOS es necesario usar Safari para instalar la app web).',
            'Pulsa Compartir (cuadrado con flecha hacia arriba) → Añadir a pantalla de inicio → confirma BrainArcade → Añadir.',
          ],
        },
      ],
    },
    register: {
      heading: '4. Cómo Registrarse e Iniciar Sesión (Creadores y Anfitriones)',
      guestCalloutTitle: 'Los jugadores NO necesitan registrarse',
      guestCalloutBody:
        'Los alumnos e invitados omiten el registro y entran directamente en https://brain-arcade-lake.vercel.app/join con su PIN de 6 dígitos.',
      emailTitle: 'Opción A — Registro con Correo y Contraseña',
      emailSteps: [
        'Abre https://brain-arcade-lake.vercel.app/auth (o pulsa Acceso Creadores en la barra superior).',
        'Selecciona la pestaña Crear Cuenta e introduce tu Nombre visible (ej. Prof. Nova), Correo electrónico y Contraseña.',
        'Pulsa Crear Cuenta de Creador y haz clic en el enlace de confirmación que llegará a tu correo.',
        'Vuelve a /auth, selecciona Iniciar Sesión y pulsa Entrar al Estudio.',
      ],
      googleTitle: 'Opción B — Continuar con Google',
      googleDesc:
        'En /auth, pulsa Continuar con Google y elige tu cuenta para entrar directamente al Panel de Creador (/dashboard).',
      localDemoNote:
        'En desarrollo local sin claves de Supabase, /auth ofrece también Entrar al Estudio Local (Demo Instantánea).',
      goAuthBtn: 'Ir a Registro e Inicio de Sesión',
    },
    play: {
      heading: '5. Cómo Jugar (Guía para Móvil y Web)',
      joinStepTitle: 'Entrar a una Sala en Vivo (3 Formas)',
      joinMethods: [
        'Escanea con la cámara del móvil el código QR proyectado por el anfitrión (rellena el PIN automáticamente).',
        'Pulsa el Enlace de Invitación compartido por el anfitrión.',
        'Abre https://brain-arcade-lake.vercel.app/join (o la tarjeta Entra a Jugar en portada) e introduce el PIN de 6 dígitos.',
      ],
      avatarStepTitle: 'Elegir Avatar y Apodo',
      avatarSteps: [
        'Pulsa Cambiar junto a Avatar Arcade para elegir tu personaje.',
        'Escribe tu Apodo y pulsa Entrar al Juego.',
        'Cuando veas «¡Estás dentro!» y «Listo para Jugar», comprueba tu nombre en la pantalla principal y espera a EMPEZAR JUEGO.',
      ],
      kickedTip:
        'Si el anfitrión expulsa un apodo inapropiado, pulsa Volver a la Página de Acceso y vuelve a entrar con otro apodo.',
      modesTitle: 'Los 4 Modos de Pregunta Interactivos',
      mobileLabel: 'Móvil',
      desktopLabel: 'Web Escritorio',
      modes: [
        {
          id: 'quiz',
          title: 'Quiz Clásico',
          mobileTip: 'Toca cualquier ficha con color + forma geométrica (▲ ◆ ● ■) + letra A–D.',
          desktopTip: 'Haz clic en una ficha o pulsa las teclas 1, 2, 3 o 4.',
          detail: 'De 2 a 4 opciones con 1 respuesta correcta y envío instantáneo.',
        },
        {
          id: 'true_false',
          title: 'Verdadero / Falso',
          mobileTip: 'Toca Verdadero o Falso.',
          desktopTip: 'Haz clic o pulsa T / V / 1 (Verdadero) o F / 2 (Falso).',
          detail: 'Ronda binaria ultrarrápida para mantener el ritmo.',
        },
        {
          id: 'puzzle',
          title: 'Puzle de Orden',
          mobileTip: 'Usa los botones grandes de 48×48 px Subir (↑) y Bajar (↓) y pulsa Confirmar Secuencia.',
          desktopTip: 'Haz clic en ↑/↓ o navega con Tab + Enter y pulsa Confirmar Secuencia.',
          detail: 'Los pasos salen mezclados; ordénalos del 1 al final en secuencia lógica o cronológica.',
        },
        {
          id: 'type_answer',
          title: 'Escribir Respuesta',
          mobileTip: 'Escribe la respuesta en tu teclado y toca Enviar Respuesta.',
          desktopTip: 'Escribe en el cuadro de texto y pulsa Enviar Respuesta o Enter.',
          detail: 'Los espacios extra se ajustan automáticamente; las mayúsculas solo cuentan si se activa Distinguir mayúsculas.',
        },
      ],
      scoringTitle: 'Puntuación, Rapidez y Bonos por Racha',
      scoringRules: [
        'Puntos Base por Velocidad: Cada acierto estándar da entre 500 y 1.000 puntos (1.000 si respondes al instante; 500 justo antes de acabarse el tiempo).',
        'Ronda 2X Puntos Dobles: Los puntos base se duplican a 1.000–2.000 pts.',
        'Bonos de Racha: A partir del 2.º acierto seguido (+100 pts), cada ronda acertada suma +100 pts más hasta un tope de +500 pts (racha de 6 o más).',
        'Fallo o Tiempo Agotado: Suma 0 pts y reinicia la racha a 0. En modo Sin tiempo (∞) no hay presión de reloj.',
      ],
    },
    host: {
      heading: '6. Cómo Crear y Dirigir Partidas (Creadores y Anfitriones)',
      dashboardTitle: 'Panel de Creador (/dashboard)',
      dashboardItems: [
        'Plantillas de Inicio en 1 Clic: Importa juegos educativos listos para usar al instante.',
        'Crear Juego o Generador IA de Quiz: Crea desde cero o deja que Gemini genere preguntas desde un tema o tus apuntes.',
        'Acciones por juego: Lanzar en Vivo, Editar, Duplicar o Eliminar (pulsa Confirmar para borrar).',
      ],
      studioTitle: 'Estudio de Creador (/studio/[gameId])',
      studioItems: [
        'Configura Título del Juego, Categoría y color de portada (con nombre accesible del color).',
        'Elige Modo de Pregunta, Temporizador, Multiplicador (1x / 2x), Enunciado, URL de Imagen y Texto Alternativo (Lectores de Pantalla).',
        'Usa Asistente IA (con botones 48×48 -/+ de cantidad, dificultad Fácil/Media/Difícil y modos) para añadir preguntas.',
        'Comprueba Preparación Inclusiva (X/4) y prueba la Simulación de Visión (Normal, Protanopia, Deuteranopia, Tritanopia, Escala de Grises, Baja Visión).',
        'Pulsa Guardar y después Lanzar en Vivo.',
      ],
      liveFlowTitle: 'Flujo de la Partida en Vivo (/host/[sessionId])',
      liveFlowStages: [
        { code: 'LOBBY', label: 'Espera y Ritmo' },
        { code: 'QUESTION_INTRO', label: '3s ¡Prepárate!' },
        { code: 'ACTIVE_QUESTION', label: 'Reloj y Respuestas' },
        { code: 'QUESTION_RESULT', label: 'Gráfico y Solución' },
        { code: 'LEADERBOARD', label: 'Top 5 Clasificación' },
        { code: 'PODIUM', label: 'Podio 1.º–3.º' },
      ],
      lobbyControlsTitle: 'Controles de Sala y Directo',
      lobbyControls: [
        'Comparte el PIN de 6 dígitos, el código QR o Copiar Enlace; prueba tú mismo con Abrir Pestaña Jugador o + Bot Demo.',
        'Pulsa Expulsar junto a cualquier apodo inadecuado y silencia o activa los efectos sonoros en la cabecera.',
        'Avanza con EMPEZAR JUEGO, Finalizar Pregunta, Ver Clasificación, Siguiente Pregunta, Ver Podio Final y Organizar de Nuevo.',
      ],
      pacingTitle: 'Ritmo Inclusivo de Partida (Ajustable en la Sala de Espera)',
      pacingModes: [
        { id: 'standard', name: 'Estándar (1x)', desc: 'Usa el tiempo exacto configurado en cada pregunta.' },
        { id: 'extended', name: 'Ampliado (1.5x)', desc: 'Añade un 50% más de tiempo para lectura en voz alta o escritura.' },
        { id: 'relaxed', name: 'Relajado (2x)', desc: 'Duplica la duración de cada temporizador.' },
        { id: 'untimed', name: 'Sin tiempo (Anfitrión)', desc: 'Sin límite automático (∞); el anfitrión avanza con Finalizar Pregunta.' },
      ],
    },
    accessibility: {
      heading: '7. Accesibilidad y Funciones Inclusivas',
      subtitle:
        'Diseñado conforme a WCAG 2.1 Nivel AA, EN 301 549 y el Acta Europea de Accesibilidad. Los ajustes se guardan en tu navegador.',
      openDrawerBtn: 'Abrir Ajustes de Accesibilidad',
      screenReaderNote:
        'Lectores de pantalla y Táctil: Incluye enlace Saltar al contenido principal (pulsa Tab arriba), foco visible, avisos aria-live y zoom con dos dedos habilitado en móvil.',
      items: [
        {
          name: 'Modo Alto Contraste (AAA)',
          effect: 'Fondo negro puro (#000000) con bordes nítidos de máximo contraste.',
          bestFor: 'Baja visión y reflejos solares',
        },
        {
          name: 'Paleta Apta para Daltonismo',
          effect: 'Fichas Okabe-Ito (>= 4.5:1 bajo Protanopia, Deuteranopia y Tritanopia) + avisos Azul/Ámbar.',
          bestFor: 'Daltonismo y deficiencia cromática',
        },
        {
          name: 'Modo Lectura para Dislexia',
          effect: 'Tipografía Atkinson Hyperlegible con mayor espacio entre letras y líneas.',
          bestFor: 'Dislexia y fatiga visual',
        },
        {
          name: 'Tamaño de Texto (100% / 125% / 150%)',
          effect: 'Amplía la tipografía limpiamente sin impedir el zoom táctil en móvil.',
          bestFor: 'Baja visión y lectura cómoda',
        },
        {
          name: 'Reducir Movimiento',
          effect: 'Desactiva pulsos del temporizador, animaciones y confeti (respeta el ajuste del sistema).',
          bestFor: 'Sensibilidad al movimiento y enfoque',
        },
        {
          name: 'Leer Preguntas Automáticamente y Velocidad (0.8x–1.25x)',
          effect: 'Lectura por voz integrada con subtítulos palabra por palabra + botones Escuchar / Detener.',
          bestFor: 'Baja visión, ceguera y aprendizaje auditivo',
        },
        {
          name: 'Alertas por Vibración',
          effect: 'Vibración táctil discreta al pulsar fichas y ver resultados en móviles compatibles.',
          bestFor: 'Confirmación táctil sin audio',
        },
        {
          name: 'Atajos de Teclado Visibles',
          effect: 'Muestra etiquetas 1–4 y T/F directamente sobre las fichas de respuesta.',
          bestFor: 'Navegación por teclado o pulsadores',
        },
      ],
    },
    shortcuts: {
      heading: '8. Comparativa Web vs. Móvil y Atajos de Teclado',
      comparisonTitle: 'Web de Escritorio vs. Web Móvil / PWA',
      aspectHeader: 'Aspecto',
      desktopHeader: 'Web de Escritorio',
      mobileHeader: 'Web Móvil y PWA',
      comparison: [
        {
          aspect: 'Uso ideal',
          desktop: 'Pantalla del anfitrión (proyector) y creación rápida en Estudio.',
          mobile: 'Mando individual para jugadores y dirección portátil.',
        },
        {
          aspect: 'Controles',
          desktop: 'Ratón o teclas 1–4, T/F, Tab + Enter.',
          mobile: 'Fichas táctiles anchas, botones de 48×48 px y vibración opcional.',
        },
        {
          aspect: 'Instalación',
          desktop: 'Botón Instalar App en Chrome / Edge.',
          mobile: 'Instalar App en Android o Compartir → Añadir a pantalla de inicio en iOS Safari.',
        },
        {
          aspect: 'Zoom y Texto',
          desktop: 'Zoom del navegador + Tamaño de Texto (100–150%).',
          mobile: 'Zoom táctil con dos dedos + Tamaño de Texto (100–150%).',
        },
      ],
      keysTitle: 'Atajos de Teclado en Vivo',
      keyHeader: 'Tecla',
      actionHeader: 'Acción',
      keys: [
        { keys: 'Tab / Shift + Tab', action: 'Mover el foco (el 1.er Tab muestra Saltar al contenido principal; ordena puzles)' },
        { keys: 'Enter / Espacio', action: 'Activar botón, mover pasos de Puzle o enviar respuesta escrita' },
        { keys: '1, 2, 3, 4', action: 'Elegir opciones A, B, C, D en Quiz Clásico' },
        { keys: 'T / V / 1 y F / 2', action: 'Elegir Verdadero o Falso en Verdadero / Falso' },
        { keys: 'Esc', action: 'Cerrar Ajustes de Accesibilidad o diálogos modales' },
      ],
    },
    faq: {
      heading: '9. Solución de Problemas y Preguntas Frecuentes',
      items: [
        {
          question: 'Aparece «Sala de juego no encontrada» al introducir el PIN.',
          answer: 'Comprueba los 6 dígitos y confirma con el anfitrión que la partida sigue abierta en la sala de espera o en curso.',
        },
        {
          question: 'El enlace de confirmación de correo falla o caduca.',
          answer: 'Vuelve a https://brain-arcade-lake.vercel.app/auth para registrarte o iniciar sesión de nuevo, o pulsa Continuar con Google. Revisa la carpeta de spam.',
        },
        {
          question: 'No veo el botón «Instalar App» en iPhone o iPad.',
          answer: 'Safari en iOS no muestra un banner automático: pulsa Compartir en Safari y selecciona Añadir a pantalla de inicio.',
        },
        {
          question: 'No se escucha el audio ni la lectura en voz alta en el móvil.',
          answer: 'Los navegadores móviles suelen requerir un toque previo en pantalla. Pulsa Escuchar en la pregunta o activa el altavoz del anfitrión y sube el volumen multimedia.',
        },
        {
          question: 'No vibra mi teléfono con las alertas táctiles.',
          answer: 'La API de vibración web funciona en navegadores Android compatibles (Chrome/Edge/Firefox); iOS Safari la restringe por sistema.',
        },
        {
          question: 'Aparece la pantalla «Sin conexión».',
          answer: 'Conéctate de nuevo a Wi-Fi o datos móviles y pulsa Reintentar conexión.',
        },
      ],
    },
  },
  'pt-BR': {
    heroBadge: 'Guia Web e Celular · Português (Brasil)',
    title: 'Manual de Uso do BrainArcade',
    subtitle:
      'Tudo o que jogadores e criadores precisam para instalar o BrainArcade, fazer cadastro de criador, entrar com PIN de 6 dígitos, jogar os 4 modos e usar os recursos de acessibilidade.',
    joinCta: 'Entrar em uma Sala (/join)',
    creatorCta: 'Cadastro / Login de Criador (/auth)',
    navLabels: {
      urls: 'URLs Diretas',
      install: 'App Web e Celular',
      register: 'Como Cadastrar',
      play: 'Como Jogar',
      host: 'Criar e Apresentar',
      accessibility: 'Acessibilidade',
      faq: 'Dúvidas e Atalhos',
    },
    urls: {
      heading: '1. Endereços de Acesso Rápido (URLs Web e Celular)',
      subtitle: 'Salve ou compartilhe estes links diretos com alunos, participantes e coanfitriões.',
      copyBtn: 'Copiar URL',
      copiedBtn: 'Copiado!',
      openBtn: 'Abrir',
      entries: [
        {
          id: 'home',
          title: 'Página Inicial',
          href: '/',
          displayUrl: 'https://brain-arcade-lake.vercel.app',
          audience: 'Para todos — campo rápido de PIN e visão geral dos modos.',
        },
        {
          id: 'join',
          title: 'Entrar em uma Sala (PIN)',
          href: '/join',
          displayUrl: 'https://brain-arcade-lake.vercel.app/join',
          audience: 'Jogadores (Modo Convidado — sem precisar de cadastro).',
        },
        {
          id: 'auth',
          title: 'Cadastro / Login de Criador',
          href: '/auth',
          displayUrl: 'https://brain-arcade-lake.vercel.app/auth',
          audience: 'Criadores e Anfitriões (E-mail/Senha ou login com Google).',
        },
        {
          id: 'dashboard',
          title: 'Painel do Criador',
          href: '/dashboard',
          displayUrl: 'https://brain-arcade-lake.vercel.app/dashboard',
          audience: 'Criadores conectados (criar, editar, gerar com IA e abrir jogos).',
        },
        {
          id: 'manual',
          title: 'Manual de Uso (Esta Página)',
          href: '/manual',
          displayUrl: 'https://brain-arcade-lake.vercel.app/manual',
          audience: 'Manual Web e Celular traduzido em en-US, es-ES e pt-BR.',
        },
      ],
    },
    roles: {
      heading: '2. Perfis de Acesso',
      playerTitle: 'Jogador / Aluno',
      playerBadge: 'Não Precisa de Conta',
      playerDesc:
        'Entre em qualquer sala ao vivo com PIN de 6 dígitos ou QR code, escolha avatar e apelido, responda aos 4 modos e suba no pódio ao vivo.',
      creatorTitle: 'Criador / Anfitrião',
      creatorBadge: 'Conta Gratuita de Criador',
      creatorDesc:
        'Crie quizzes manualmente ou com Assistente IA do Gemini, importe modelos em 1 clique, confira o Índice de Inclusão e controle o ritmo da partida.',
    },
    install: {
      heading: '3. Instalação na Web e no Celular (Navegador + App PWA)',
      subtitle:
        'Jogue direto pelo navegador ou instale o BrainArcade na tela inicial em tela cheia.',
      installNowBtn: 'Instalar App BrainArcade',
      offlineNoteTitle: 'Conexão com a Internet Necessária',
      offlineNoteBody:
        'Salas ao vivo, entrada por PIN e placares em tempo real exigem internet. Se cair a rede, o app mostra a tela /offline com o botão Tentar reconectar.',
      platforms: [
        {
          id: 'desktop',
          title: 'Web no Computador (Chrome, Edge, Safari, Firefox)',
          steps: [
            'Acesse https://brain-arcade-lake.vercel.app no seu navegador.',
            'Opcional (Chrome / Edge): Clique em Instalar App na barra superior (ou no ícone de instalação na barra de endereço) para abrir em janela dedicada.',
          ],
        },
        {
          id: 'android',
          title: 'Celular Android (Chrome, Edge, Samsung Internet)',
          steps: [
            'Acesse https://brain-arcade-lake.vercel.app no celular ou tablet.',
            'Toque em Instalar App na barra superior (quando disponível), ou abra o menu ⋮ do navegador e toque em Adicionar à tela inicial / Instalar aplicativo.',
          ],
        },
        {
          id: 'ios',
          title: 'iPhone e iPad (iOS / iPadOS — Safari)',
          steps: [
            'Acesse https://brain-arcade-lake.vercel.app no Safari (o iOS exige Safari para instalar apps web na tela inicial).',
            'Toque em Compartilhar (quadrado com seta para cima) → Adicionar à Tela de Início → confirme BrainArcade → Adicionar.',
          ],
        },
      ],
    },
    register: {
      heading: '4. Como se Cadastrar e Entrar (Criadores e Anfitriões)',
      guestCalloutTitle: 'Jogadores NÃO precisam fazer cadastro',
      guestCalloutBody:
        'Alunos e convidados pulam o cadastro e entram direto em https://brain-arcade-lake.vercel.app/join usando o PIN de 6 dígitos.',
      emailTitle: 'Opção A — Cadastro com E-mail e Senha',
      emailSteps: [
        'Acesse https://brain-arcade-lake.vercel.app/auth (ou toque em Login de Criador na barra superior).',
        'Selecione a aba Criar Conta e preencha Nome de exibição (ex.: Prof. Nova), E-mail e Senha.',
        'Toque em Criar Conta de Criador e clique no link de confirmação enviado para o seu e-mail.',
        'Volte para /auth, selecione Entrar e clique em Entrar no Estúdio.',
      ],
      googleTitle: 'Opção B — Continuar com o Google',
      googleDesc:
        'Em /auth, toque em Continuar com o Google e escolha sua conta para ir direto ao Painel do Criador (/dashboard).',
      localDemoNote:
        'Em ambiente local sem chaves do Supabase, /auth também exibe Entrar no Estúdio Local (Demo Instantânea).',
      goAuthBtn: 'Abrir Página de Cadastro e Login',
    },
    play: {
      heading: '5. Como Jogar (Guia para Celular e Web)',
      joinStepTitle: 'Entrar em uma Sala ao Vivo (3 Formas)',
      joinMethods: [
        'Aponte a câmera do celular para o QR code na tela do anfitrião (preenche o PIN na hora).',
        'Toque ou clique no Link de Convite compartilhado pelo anfitrião.',
        'Acesse https://brain-arcade-lake.vercel.app/join (ou o cartão Entre em um Jogo na página inicial) e digite o PIN de 6 dígitos.',
      ],
      avatarStepTitle: 'Escolher Avatar e Apelido',
      avatarSteps: [
        'Toque em Trocar ao lado de Avatar Arcade para alternar entre os personagens.',
        'Digite um Apelido adequado e toque em Entrar no Jogo.',
        'Ao ver "Você entrou!" e "Pronto para Jogar", confira seu nome na tela principal e aguarde INICIAR JOGO.',
      ],
      kickedTip:
        'Se o anfitrião remover um apelido impróprio, toque em Voltar à Tela de Entrada na tela Removido da Sala e entre novamente com outro apelido.',
      modesTitle: 'Os 4 Modos de Pergunta Interativos',
      mobileLabel: 'Celular',
      desktopLabel: 'Web Computador',
      modes: [
        {
          id: 'quiz',
          title: 'Quiz Clássico',
          mobileTip: 'Toque em qualquer botão com cor + forma (▲ ◆ ● ■) + letra A–D.',
          desktopTip: 'Clique em um botão ou pressione as teclas 1, 2, 3 ou 4.',
          detail: 'De 2 a 4 alternativas com 1 resposta correta e confirmação imediata.',
        },
        {
          id: 'true_false',
          title: 'Verdadeiro / Falso',
          mobileTip: 'Toque em Verdadeiro ou Falso.',
          desktopTip: 'Clique ou pressione T / V / 1 (Verdadeiro) ou F / 2 (Falso).',
          detail: 'Disputa binária rápida para manter o ritmo lá em cima.',
        },
        {
          id: 'puzzle',
          title: 'Ordenar Sequência',
          mobileTip: 'Use os botões de 48×48 px Subir (↑) e Descer (↓) ao lado de cada item e toque em Confirmar Sequência.',
          desktopTip: 'Clique em ↑/↓ ou navegue com Tab + Enter e aperte Confirmar Sequência.',
          detail: 'Os itens vêm embaralhados; organize de 1 até o fim na ordem lógica ou cronológica exata.',
        },
        {
          id: 'type_answer',
          title: 'Digitar Resposta',
          mobileTip: 'Digite sua resposta no teclado e toque em Enviar Resposta.',
          desktopTip: 'Digite no campo de texto e aperte Enviar Resposta ou Enter.',
          detail: 'Espaços extras são ignorados automaticamente; maiúsculas só importam se Diferenciar maiúsculas estiver ativado.',
        },
      ],
      scoringTitle: 'Pontuação, Velocidade e Bônus de Sequência',
      scoringRules: [
        'Pontos Base por Velocidade: Cada acerto padrão vale de 500 a 1.000 pontos (1.000 para resposta imediata; 500 no limite do tempo).',
        'Rodadas 2X Pontos em Dobro: Os pontos base dobram para 1.000–2.000 pts.',
        'Bônus de Sequência: A partir do 2.º acerto seguido (+100 pts), cada acerto consecutivo soma +100 pts até o teto de +500 pts (sequência de 6+).',
        'Erro ou Tempo Esgotado: Rende 0 pts e zera a sequência. No modo Sem tempo (∞) não há pressão de relógio.',
      ],
    },
    host: {
      heading: '6. Como Criar e Apresentar Jogos (Criadores e Anfitriões)',
      dashboardTitle: 'Painel do Criador (/dashboard)',
      dashboardItems: [
        'Modelos Prontos em 1 Clique: Importe quizzes educacionais prontos instantaneamente.',
        'Criar Jogo ou Gerador de Quiz com IA: Comece do zero ou deixe o Gemini criar perguntas por tema ou resumo colado.',
        'Ações do cartão: Iniciar ao Vivo, Editar, Duplicar ou Excluir (clique em Confirmar para apagar).',
      ],
      studioTitle: 'Estúdio de Criação (/studio/[gameId])',
      studioItems: [
        'Defina Título do Jogo, Categoria e cor da capa (com nome da cor em texto acessível).',
        'Configure Modo da Pergunta, Tempo, Multiplicador (1x / 2x), Enunciado, URL da Imagem e Texto Alternativo (Leitores de Tela).',
        'Use Assistente IA (com botões 48×48 -/+ de quantidade, dificuldade Fácil/Médio/Difícil e modos) para adicionar perguntas.',
        'Confira o Índice de Inclusão (X/4) e teste as cores em Normal, Protanopia, Deuteranopia, Tritanopia, Escala de Cinza ou Baixa Visão no Simulador de Visão.',
        'Clique em Salvar e depois em Iniciar ao Vivo.',
      ],
      liveFlowTitle: 'Fluxo da Partida ao Vivo (/host/[sessionId])',
      liveFlowStages: [
        { code: 'LOBBY', label: 'Espera e Ritmo' },
        { code: 'QUESTION_INTRO', label: '3s Prepare-se!' },
        { code: 'ACTIVE_QUESTION', label: 'Tempo e Respostas' },
        { code: 'QUESTION_RESULT', label: 'Gráfico e Gabarito' },
        { code: 'LEADERBOARD', label: 'Top 5 Placar' },
        { code: 'PODIUM', label: 'Pódio 1.º–3.º' },
      ],
      lobbyControlsTitle: 'Controles da Sala e Transmissão',
      lobbyControls: [
        'Compartilhe o PIN de 6 dígitos, o QR code ou Copiar Link; teste sozinho com Abrir Aba de Jogador ou + Bot Demo.',
        'Clique em Remover ao lado de apelidos impróprios e ative/silencie efeitos sonoros no topo.',
        'Avance com INICIAR JOGO, Encerrar Pergunta, Mostrar Placar, Próxima Pergunta, Mostrar Pódio Final e Jogar Novamente.',
      ],
      pacingTitle: 'Ritmo Inclusivo da Partida (Escolhido na Sala de Espera)',
      pacingModes: [
        { id: 'standard', name: 'Padrão (1x)', desc: 'Mantém o tempo exato configurado em cada pergunta.' },
        { id: 'extended', name: 'Estendido (1.5x)', desc: 'Dá 50% mais tempo por pergunta para leitura ou digitação.' },
        { id: 'relaxed', name: 'Relaxado (2x)', desc: 'Dobra a duração de todos os cronômetros.' },
        { id: 'untimed', name: 'Sem tempo (Anfitrião)', desc: 'Sem limite automático (∞); o anfitrião avança com Encerrar Pergunta.' },
      ],
    },
    accessibility: {
      heading: '7. Acessibilidade e Recursos Inclusivos',
      subtitle:
        'Projetado seguindo WCAG 2.1 Nível AA e EN 301 549. Suas preferências ficam salvas automaticamente no navegador.',
      openDrawerBtn: 'Abrir Configurações de Acessibilidade',
      screenReaderNote:
        'Leitores de tela e Toque: Inclui link Pular para o conteúdo principal (pressione Tab no topo), foco visível, anúncios aria-live e zoom com pinça habilitado no celular.',
      items: [
        {
          name: 'Modo Alto Contraste (AAA)',
          effect: 'Fundo preto puro (#000000) com bordas nítidas de altíssimo contraste.',
          bestFor: 'Baixa visão e brilho de tela',
        },
        {
          name: 'Paleta Segura para Daltonismo',
          effect: 'Botões Okabe-Ito (>= 4.5:1 sob Protanopia, Deuteranopia e Tritanopia) + avisos Azul/Âmbar.',
          bestFor: 'Daltonismo e deficiência visual de cores',
        },
        {
          name: 'Modo Leitura para Dislexia',
          effect: 'Fonte Atkinson Hyperlegible com maior espaçamento entre letras e linhas.',
          bestFor: 'Dislexia e cansaço visual',
        },
        {
          name: 'Tamanho do Texto (100% / 125% / 150%)',
          effect: 'Amplia textos em todas as telas sem bloquear o zoom com os dedos.',
          bestFor: 'Baixa visão e leitura confortável',
        },
        {
          name: 'Reduzir Movimento',
          effect: 'Desativa pulsação do cronômetro, animações e confetes (respeita preferência do sistema).',
          bestFor: 'Conforto vestibular e foco',
        },
        {
          name: 'Ler Perguntas Automaticamente e Velocidade (0.8x–1.25x)',
          effect: 'Leitura em voz alta integrada com legendas palavra por palavra + botões Ouvir / Parar.',
          bestFor: 'Cegueira/baixa visão e aprendizado auditivo',
        },
        {
          name: 'Alertas por Vibração',
          effect: 'Vibração tátil sutil ao tocar opções e ver resultados em celulares compatíveis.',
          bestFor: 'Retorno tátil sem áudio',
        },
        {
          name: 'Dicas de Atalhos de Teclado',
          effect: 'Exibe teclas 1–4 e T/F diretamente sobre os botões de resposta.',
          bestFor: 'Uso com teclado e acionadores',
        },
      ],
    },
    shortcuts: {
      heading: '8. Comparativo Web vs. Celular e Atalhos de Teclado',
      comparisonTitle: 'Web no Computador vs. Web no Celular / PWA',
      aspectHeader: 'Aspecto',
      desktopHeader: 'Web no Computador',
      mobileHeader: 'Web no Celular e PWA',
      comparison: [
        {
          aspect: 'Ideal para',
          desktop: 'Tela do anfitrião (projetor) e edição rápida no Estúdio.',
          mobile: 'Controle individual do jogador e apresentação portátil.',
        },
        {
          aspect: 'Comandos',
          desktop: 'Mouse ou teclas 1–4, T/F, Tab + Enter.',
          mobile: 'Botões táteis amplos, setas de 48×48 px e vibração opcional.',
        },
        {
          aspect: 'Instalação',
          desktop: 'Botão Instalar App no Chrome / Edge.',
          mobile: 'Instalar App no Android ou Compartilhar → Adicionar à Tela de Início no iOS Safari.',
        },
        {
          aspect: 'Zoom e Fonte',
          desktop: 'Zoom do navegador + Tamanho do Texto (100–150%).',
          mobile: 'Zoom com pinça habilitado + Tamanho do Texto (100–150%).',
        },
      ],
      keysTitle: 'Atalhos de Teclado Ao Vivo',
      keyHeader: 'Tecla',
      actionHeader: 'Ação',
      keys: [
        { keys: 'Tab / Shift + Tab', action: 'Mover foco (o 1.º Tab mostra Pular para o conteúdo principal; ordena sequências)' },
        { keys: 'Enter / Espaço', action: 'Acionar botão, mover itens da sequência ou enviar resposta digitada' },
        { keys: '1, 2, 3, 4', action: 'Escolher opções A, B, C, D no Quiz Clássico' },
        { keys: 'T / V / 1 e F / 2', action: 'Escolher Verdadeiro ou Falso em Verdadeiro / Falso' },
        { keys: 'Esc', action: 'Fechar Configurações de Acessibilidade ou janelas modais' },
      ],
    },
    faq: {
      heading: '9. Solução de Problemas e Perguntas Frequentes',
      items: [
        {
          question: 'Aparece "Sala de jogo não encontrada" ao digitar o PIN.',
          answer: 'Confira os 6 dígitos e peça ao anfitrião para verificar se a sala ainda está aberta na espera ou em andamento.',
        },
        {
          question: 'O link de confirmação de e-mail falhou ou expirou.',
          answer: 'Volte para https://brain-arcade-lake.vercel.app/auth para se cadastrar ou entrar novamente, ou toque em Continuar com o Google. Confira a caixa de spam.',
        },
        {
          question: 'Por que o botão "Instalar App" não aparece no iPhone ou iPad?',
          answer: 'O Safari no iOS não mostra banner automático de instalação: toque em Compartilhar no Safari e selecione Adicionar à Tela de Início.',
        },
        {
          question: 'O som ou a leitura em voz alta não saem no celular.',
          answer: 'Navegadores móveis costumam exigir um primeiro toque na tela. Toque em Ouvir na pergunta ou ative o som na tela do anfitrião e verifique o volume de mídia.',
        },
        {
          question: 'A vibração tátil não funciona no meu celular.',
          answer: 'A Web Vibration API funciona em navegadores Android compatíveis (Chrome/Edge/Firefox); o Safari no iOS bloqueia vibração pela web.',
        },
        {
          question: 'Aparece a tela "Você está offline".',
          answer: 'Reconecte ao Wi-Fi ou dados móveis e toque em Tentar reconectar.',
        },
      ],
    },
  },
};
