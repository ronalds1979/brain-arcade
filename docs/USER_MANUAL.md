# BrainArcade — Web & Mobile User Manual (English US)

**Languages:** **English (US)** · [Español (España)](./USER_MANUAL.es-ES.md) · [Português (Brasil)](./USER_MANUAL.pt-BR.md)

Welcome to **BrainArcade**, a free, real-time multiplayer educational quiz, trivia, and puzzle platform designed for classrooms, study groups, live events, and family game nights. Players join instantly with a 6-digit Game PIN—no account required—while creators build, AI-generate, and host live sessions from any desktop or mobile device.

- **Supported App Languages:** English (US), Spanish (Spain), and Portuguese (Brazil) — switch anytime using the **Language Switcher** in the top navigation bar.

---

## 1. Quick Access URLs

| Action | Direct Web & Mobile URL | Who Uses It? |
| :--- | :--- | :--- |
| **Home Page** | https://brain-arcade-lake.vercel.app | Everyone (quick PIN box + game overview) |
| **Join a Live Room (PIN)** | https://brain-arcade-lake.vercel.app/join | **Players** (Guest Mode — no account needed) |
| **Register / Creator Login** | https://brain-arcade-lake.vercel.app/auth | **Creators & Hosts** (Email or Google sign-in) |
| **Creator Dashboard** | https://brain-arcade-lake.vercel.app/dashboard | **Signed-In Creators** (manage & launch games) |
| **In-App User Manual** | https://brain-arcade-lake.vercel.app/manual | Everyone (localized Web & Mobile manual in `en-US`, `es-ES`, `pt-BR`) |

---

## 2. Roles at a Glance

| Role | Account Needed? | What You Can Do |
| :--- | :--- | :--- |
| **Player (Guest Mode)** | **No** | Join live rooms using a 6-digit PIN or QR code, pick an arcade avatar and nickname, answer all 4 question types, and compete on live leaderboards. |
| **Creator / Host** | **Yes** *(Email or Google)* | Create quizzes manually or with AI Assist, import 1-click starter templates, check accessibility readiness, launch live rooms, pick timer pacing, and control the game flow. |

---

## 3. Web & Mobile Setup (Browser + Installable PWA)

BrainArcade runs directly in any modern browser and can also be installed as a standalone **Progressive Web App (PWA)** with full-screen gameplay and home-screen icons (`display: standalone`, any orientation).

### Desktop Web (Windows, macOS, Linux, ChromeOS)

1. Open https://brain-arcade-lake.vercel.app in **Chrome**, **Edge**, **Safari**, or **Firefox**.
2. **Optional — Install as a Desktop App (Chrome / Edge):**
   - Click the **Install App** button in the top navigation bar (or the install icon in your browser's address bar) and confirm installation.
   - BrainArcade opens in its own dedicated window without browser tabs cluttering the screen.

### Android Mobile (Chrome / Edge / Samsung Internet)

1. Open https://brain-arcade-lake.vercel.app on your phone or tablet.
2. Tap **Install App** in the BrainArcade navigation bar (when shown), or open your browser's **`⋮`** menu and select **Add to Home screen** / **Install app**.
3. Tap **Install**. BrainArcade will appear in your app drawer and home screen like a native app.

### iPhone & iPad (iOS / iPadOS — Safari)

1. Open https://brain-arcade-lake.vercel.app in **Safari** *(iOS requires Safari to install home-screen PWAs)*.
2. Tap the **Share** button (square with an upward arrow).
3. Scroll down and tap **Add to Home Screen**.
4. Confirm the name (**BrainArcade**) and tap **Add** in the top-right corner.

> [!NOTE]
> **Internet Requirement:** Live rooms, PIN joining, and real-time leaderboards require an active internet connection. If your device goes offline, BrainArcade displays the `/offline` screen with a **Try Reconnecting** button.

---

## 4. How to Register & Sign In (Creators & Hosts Only)

> [!TIP]
> **Players Do Not Need to Register:** Students and guests skip registration completely and go straight to https://brain-arcade-lake.vercel.app/join.

If you want to create, save, or host games on Desktop Web or Mobile:

1. Open https://brain-arcade-lake.vercel.app/auth (or tap **Creator Login** in the top bar / **Open Creator Studio** on the Home page).
2. Choose one of the two sign-up methods:
   - **Option A — Register with Email & Password:**
     1. Select the **Create Account** tab.
     2. Enter your **Display Name** (e.g., `Prof. Nova`), **Email**, and **Password**.
     3. Tap **Create Creator Account**.
     4. Open your email inbox and click the verification link (`Check your email to confirm your account, then sign in.`).
     5. Return to https://brain-arcade-lake.vercel.app/auth, select **Sign In**, and click **Sign In to Studio**.
   - **Option B — Google Account:**
     - Tap **Continue with Google** and select your Google account. You are signed in immediately and taken to your Creator Dashboard (`/dashboard`).
3. *(Local / Self-Hosted Dev without Supabase)*: If running in **Local Arcade Mode**, click **Enter Local Arcade Studio (Instant Demo)** to test immediately using pre-loaded starter quizzes stored in your browser.

---

## 5. How to Play (Player Guide — Web & Mobile)

### Step 1: Join a Live Room

You can enter a match in **three ways**:

1. **Scan QR Code (Mobile):** Point your phone camera at the QR code on the host's screen to open the room with the PIN pre-filled.
2. **Open Join Link:** Tap or click the link shared by the host.
3. **Enter PIN Manually:**
   - Open https://brain-arcade-lake.vercel.app and type the **6-digit Game PIN** under **Jump Into a Game**, then press **Enter Arcade Room**, **or**
   - Go directly to https://brain-arcade-lake.vercel.app/join (or tap **Join PIN** in the top bar) and enter the **6-Digit Game PIN**.

### Step 2: Pick Your Avatar & Nickname

1. On `/join`, tap **Swap** next to the **Arcade Avatar** to cycle through built-in avatars.
2. Enter your **Nickname** (keep it classroom/group appropriate—hosts can kick inappropriate names from the lobby).
3. Tap **Enter Game**.
4. Once you see **"You're in!"** and **"Ready to Play"**, check that your name appears on the host screen and wait for the host to press **START GAME**.

> [!TIP]
> **If You Are Removed from the Lobby:** If the host kicks a nickname, your screen shows **Removed from Room**. Tap **Return to Join Page** and rejoin with a different nickname.

### Step 3: Answering Questions (All 4 Game Modes)

Each round opens with a **3-second "Eyes Ready!"** countdown (`QUESTION_INTRO`), followed by the active question (`ACTIVE_QUESTION`). Once you submit an answer, your screen locks in (**Answer Locked In!**) until everyone finishes or the timer runs out.

#### 1. Classic Quiz
- **Visual cues:** 2 to 4 large tiles marked with distinct **colors**, **geometric shapes** (`▲`, `◆`, `●`, `■`), and **letters** (`A`, `B`, `C`, `D`).
- **Mobile:** Tap any answer tile.
- **Desktop Web:** Click a tile or press number keys **`1`**, **`2`**, **`3`**, or **`4`**.

#### 2. True / False
- **Mobile:** Tap **True** or **False**.
- **Desktop Web:** Click a tile or press **`T`** / **`V`** / **`1`** for **True**, or **`F`** / **`2`** for **False**.

#### 3. Puzzle Ordering
- Items arrive shuffled. Arrange them in exact chronological or logical order from top (**1**) to bottom.
- **Mobile & Desktop:** Tap or click the large (`48×48`) **Up (`↑`)** and **Down (`↓`)** buttons beside each card (or use `Tab` + `Enter` on a keyboard).
- When satisfied, press **Lock In Sequence** to submit.

#### 4. Type Answer (Short Trivia)
- Type your answer into the text box and press **Submit Answer** (or `Enter`).
- Extra leading/trailing spaces and repeated spaces are normalized automatically. Capitalization only matters if the host enabled **Case-sensitive** on that question.

### Step 4: Scoring, Streaks & Results

- **Speed-Scaled Points:**
  - Every correct standard answer earns between **500 and 1,000 base points**—answering immediately earns up to **1,000 pts**, while answering right before time expires earns **500 pts**.
  - **Double Points Rounds (`2X DOUBLE POINTS`):** Base points double to **1,000–2,000 pts**.
  - **Untimed Mode:** If the host chooses **Untimed (Host-Paced)**, there is no countdown pressure (`∞`).
- **Streak Bonuses:**
  - Consecutive correct answers build a streak starting on your **2nd correct answer in a row (`+100 pts`)**, adding `+100` per streak step up to a maximum of **`+500 pts`** (at 6+ consecutive correct answers).
  - Answering incorrectly or running out of time awards **`0 pts`** and resets your streak to `0`.
- **Between & After Rounds:**
  - **Question Result:** Shows **Correct!**, **Not Quite!**, or **Time's Up!**, points earned, your streak, and your current rank.
  - **Leaderboard:** Shows the **Top Players** and your standing (`#rank`).
  - **Final Podium:** Celebrates 1st, 2nd, and 3rd place alongside **Final Standings**. Tap **Join Another Game** when finished.

---

## 6. How to Create & Host Games (Creator & Host Guide)

Creators can build, edit, and host full games from either a **Desktop browser** or a **Mobile device / PWA**.

### Step 1: Manage Games on the Dashboard

Open https://brain-arcade-lake.vercel.app/dashboard (**Your Arcade Games**) to:
- **1-Click Starter Templates:** Import ready-made educational games in one click.
- **Create Game:** Start a blank quiz and open it in the Studio.
- **AI Quiz Generator:** Generate a complete new game automatically with Gemini AI.
- **Per-Game Actions:** **Host Live**, **Edit**, **Duplicate**, or **Delete** (press twice to **Confirm**).

### Step 2: Build & Review in Creator Studio (`/studio/[gameId]`)

1. **Game Header:** Set your **Game Title**, **Category**, and **Cover Color** (each color swatch displays a localized human-readable color name, e.g., *"Selected color: ..."*).
2. **Manage Questions:** Click **Add Question**, switch between questions (`Q1`, `Q2`, ...), or reorder/duplicate/delete them.
3. **Edit Each Question:**
   - **Question Mode:** `Classic Quiz`, `True / False`, `Puzzle Order`, or `Type Answer`.
   - **Timer:** Configurable duration per question.
   - **Points Multiplier:** `Standard (1x)` or `Double (2x)`.
   - **Question Prompt** and **Optional Image URL**.
   - **Image Alt-Text (Screen Readers):** Whenever you add an image URL, describe what is shown (e.g., *"Solar system diagram showing Mars"*) so blind and low-vision players hear a meaningful description.
   - **Answer Configuration:**
     - *Classic Quiz:* Edit 2–4 choices and tap the checkmark on the correct answer.
     - *True / False:* Pick **True** or **False**.
     - *Puzzle Order:* Enter 3–4 items in correct order (`1 → count`); BrainArcade shuffles them automatically for players.
     - *Type Answer:* Enter comma-separated accepted answers and toggle **Case-sensitive** if needed.
4. **Generate with AI Assist:**
   - Click **AI Assist**, enter a **Topic or Source Notes** (or paste study notes), use the large (`48×48`) **`-` / `+`** steppers to pick how many questions to create, choose **Difficulty** (`Easy`, `Medium`, `Hard`) and **Question Modes**, and generate ready-to-play questions appended directly to your quiz.
5. **Check the Inclusivity Readiness Scorecard (`X/4`):**
   - **Alt-Text:** Confirms every image has screen-reader alt-text.
   - **Clear Prompts:** Flags overly long or unclear wording.
   - **Accessible Reading Timers:** Recommends `>= 15s` for quizzes/type-answer and `>= 20s` for puzzles.
   - **Color-Independent Wording:** Flags clues like *"Click the red button"* so color-blind players and screen-reader users aren't excluded.
6. **Test with the Vision Preview Simulator:**
   - Expand **Vision Preview** in Studio to preview your editor and tiles under **Normal**, **Protanopia**, **Deuteranopia**, **Tritanopia**, **Grayscale**, or **Low Vision**.
7. Click **Save**, then **Host Live**!

### Step 3: Host a Live Match (`/host/[sessionId]`)

#### Live Game Flow

```mermaid
flowchart LR
    lobby["LOBBY (Wait, Pick Pacing, Share PIN/QR)"] --> intro["QUESTION_INTRO (3s Get Ready)"]
    intro --> active["ACTIVE_QUESTION (Timer & Live Answers)"]
    active --> result["QUESTION_RESULT (Bar Chart & Answer)"]
    result --> board["LEADERBOARD (Top Players)"]
    board -->|More Questions| intro
    board -->|Last Question| podium["PODIUM (1st, 2nd, 3rd Place)"]
```

#### Host Lobby Controls
- **Share Room:** Display the giant **PIN** and **QR code** on a projector, shared screen, or video call, or tap **Copy Join Link**.
- **Test Solo:** Tap **Open Player Tab** or **+ Demo Bot** to try the match yourself before going live.
- **Moderate Lobby:** Tap **Kick** next to any inappropriate nickname.
- **Audio Toggle:** Mute or unmute sound effects from the host header.
- **Select Inclusive Pacing Mode** *(before starting)*:
  - **Standard (`1x`):** Uses each question's configured timer.
  - **Extended (`1.5x`):** Gives 50% more time per question (helpful for reading aloud or mobile typing).
  - **Relaxed (`2x`):** Doubles every timer.
  - **Untimed (Host-Paced):** Removes automatic timer expiry (`∞`); advance at your group's pace using **End Question**.
- **Run the Match:** Tap **START GAME**, then use **End Question** (when ready), **Show Leaderboard** / **Next Question**, and **Show Final Podium** (with **Host Again** at the end to start a fresh match).

---

## 7. Accessibility & Inclusive Features (Web & Mobile)

Tap or click the **Accessibility** button in the top navigation bar (also accessible right inside the Host and Player live screens) to open the **Accessibility Settings** drawer. Press **`Esc`** or tap **Close** anytime to dismiss it. Settings save automatically in your browser.

| Setting | What It Does | Best For |
| :--- | :--- | :--- |
| **High-Contrast Mode (AAA)** | Switches to a pure black `#000000` background with crisp high-contrast borders. | Low vision, bright classrooms, sunlight glare on mobile |
| **Color-Blind-Friendly Palette** | Switches answer tiles to an **Okabe-Ito CVD-safe palette** verified `>= 4.5:1` across Protanopia, Deuteranopia, and Tritanopia, and changes result banners/charts to Blue/Amber cues alongside shape & letter badges. | Protanopia, Deuteranopia, Tritanopia, color-vision deficiency |
| **Dyslexia-Friendly Reading Mode** | Applies the **Atkinson Hyperlegible** typeface with wider line height and letter spacing. | Dyslexia, visual crowding, rapid reading |
| **Text Scale (`100%` / `125%` / `150%`)** | Enlarges UI typography cleanly across screens while preserving pinch-to-zoom on mobile. | Low vision, large-screen readability |
| **Reduce Motion** | Disables pulsing timers, slide-in animations, and podium confetti bursts (also respects your OS Reduced Motion setting). | Vestibular sensitivity, motion sickness, distraction reduction |
| **Auto Read Questions Aloud & Speech Speed (`0.8x`–`1.25x`)** | Uses your browser's speech synthesis to speak new questions aloud with **live word-by-word highlighting captions**; manual **Listen / Stop** buttons also appear on prompts. | Blind/low-vision players, auditory learners, younger students |
| **Tactile Vibration Alerts** | Triggers subtle vibration patterns on tap, correct answers, and alerts on supported mobile browsers. | Mobile players who want non-visual/non-audio feedback |
| **Keyboard Shortcut Hints** | Displays keycap badges (`1–4`, `T/F`) directly on answer tiles. | Keyboard & switch users on desktop or tablet keyboards |

Inside the drawer, you can also tap **Accessibility Statement & Shortcuts** to view BrainArcade's WCAG 2.1 AA / EN 301 549 / EAA compliance notes and keyboard reference, or **Reset Defaults** to restore defaults.

- **Screen Readers (TalkBack, VoiceOver, NVDA, JAWS):** BrainArcade includes a **Skip to main content** link (press `Tab` at the top of any page), visible `:focus-visible` rings, `aria-live` announcements for timer warnings and live game transitions, and descriptive `aria-label`s on result bars and controls.

---

## 8. Web vs. Mobile Comparison & Keyboard Shortcuts

### Desktop Web vs. Mobile Web / PWA

| Area | Desktop Web | Mobile Web & Installed PWA |
| :--- | :--- | :--- |
| **Primary Use** | Best for **Host View** (screen-sharing / projector) and building large quizzes in Studio. | Best for **Players** holding a controller in hand, plus on-the-go hosting. |
| **Answering Input** | Mouse click or **`1–4` / `T` / `F` / `Tab` + `Enter`** keyboard shortcuts. | Full-width touch tiles and **`48×48`px** steppers; optional tactile vibration. |
| **Installing** | Chrome / Edge **Install App** button opens standalone desktop window. | **Add to Home Screen** / **Install App** on Android & iOS Safari. |
| **Zoom & Text** | Browser zoom (`Ctrl` + `+`) + **Text Scale (`100–150%`)**. | Full **pinch-to-zoom** enabled + **Text Scale (`100–150%`)**. |

### Live Play & Navigation Keyboard Shortcuts (Web & External Keyboards)

| Key | Action |
| :--- | :--- |
| **`Tab` / `Shift + Tab`** | Navigate focus (first `Tab` reveals **Skip to main content**; navigate Puzzle ordering & buttons) |
| **`Enter` / `Space`** | Activate focused button, move Puzzle item Up/Down, or submit Type Answer |
| **`1` `2` `3` `4`** | Select options `A`, `B`, `C`, `D` during **Classic Quiz** |
| **`T` / `V` / `1`** and **`F` / `2`** | Select **True** or **False** during **True / False** |
| **`Esc`** | Close **Accessibility Settings** or modal dialogs |

---

## 9. Troubleshooting & FAQ

- **"Game room not found" when entering a PIN:**
  Double-check all 6 digits and make sure the host's live room is still open in Lobby or in-progress (not ended or closed).
- **Email confirmation link failed or expired when creating an account:**
  If you signed up earlier or clicked an old link, return to https://brain-arcade-lake.vercel.app/auth and sign up or sign in again, or use **Continue with Google**. Check spam/promotions for the verification message.
- **"Install App" button doesn't appear on iPhone or iPad:**
  iOS/iPadOS does not show a web install banner button—open https://brain-arcade-lake.vercel.app in **Safari**, tap **Share**, and select **Add to Home Screen**.
- **Read-Aloud audio or sound effects don't play on mobile:**
  Mobile browsers often require one initial tap inside the page before allowing speech or Web Audio. Tap **Listen** on a question or unmute the audio button on the Host screen, and check that your phone's media volume is up.
- **No vibration on tactile alerts:**
  Vibration requires a mobile device whose browser supports the Web Vibration API (Android Chrome/Edge/Firefox support it; iOS Safari restricts web vibration).
- **App shows "You're Offline":**
  Check Wi-Fi or cellular data and tap **Try Reconnecting**.
