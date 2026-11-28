# LinguaMaster 4.0 — Release and QA report

**Date:** 2026-11-28  
**Source:** [bakakuri/4.6](https://github.com/bakakuri/4.6)  
**Target:** [ucxouri.vercel.app](https://ucxouri.vercel.app)  
**Supabase project:** `bxnuxahaowecewtmstju`  
**Delivery model:** one release based on the existing 3.6 implementation, with no user-data migration or deletion.

## What was implemented

| Area | Release scope |
|---|---|
| Dashboard | Responsive mission panel with three actionable study steps (flashcards, grammar, exercises), real daily word goal, student-friendly hero composition |
| Visual design | Unified pastel surfaces, responsive two-column exercise selection, motion states, hover and focus interactions, reduced-motion support |
| Assets | Six original **real RGBA transparent PNGs** in `public/images/` (book, cards, headphones, trophy, speech, target). Inline-SVG favicon replaced by PNG |
| Navigation | PNG-based sidebar and mobile-tab icons; the previous routes and admin view remain intact |
| Flashcards | Space-to-flip; keys 1/2/3 for hard/medium/easy ratings; accessible keyboard hint; 3D-styled PNG on the card |
| Spaced review | A backward-compatible date-based due schedule using existing `mastery` and `updated_at`: 6 h / 1 d / 3 d / 7 d bands. No schema or data reset |
| Exercises | Starter practice with up to 18 catalog words for learners with fewer than 4 mastered words, instead of hiding all exercises; progress-load error handling |
| Grammar | Georgian labels for the established diagnostic, review, analytics, roadmap, practice modes and curriculum; scoped responsive polish |
| Account security | Settings panel checks identity using `supabase.auth.getUser()` and allows user-triggered token/session refresh, without displaying token values |
| Authentication | Existing sign-in, password recovery, password update, and auth event handling from 3.6 preserved |
| Realtime duels | Existing RLS and server-validated grading, polling/reconnect recovery, invitation throttling, and winner logic preserved |
| Performance | Lazy feature screens and bundle-size budgets retained; new CSS and image assets validated |
| Release | A single version `4.0.0` with static audit + duel, staging-safety and wordBank tests in GitHub Actions/Vercel |

## Tested

### CI / Build
- Static audit **50/50 PASS**.
- Duel state tests **9/9 PASS**.
- Staging guard tests **3/3 PASS**.
- Word review interval tests **5/5 PASS**.
- All four bundle budgets PASS.
- Latest GitHub Actions feature build PASS; Vercel Preview READY.

### Browser, isolated mock-auth environment
- Desktop 1440px: 12 core routes navigated without horizontal overflow or uncaught JavaScript exceptions.
- Mobile 390px: 4 main tab routes navigated without horizontal overflow or uncaught JavaScript exceptions.
- Mission button launches flashcards.
- On desktop and mobile: PNG assets loaded with nonzero natural dimensions (96×96).
- Space flips the flashcard; keyboard rating triggers mocked progress and XP requests.
- Initial practice catalog renders eight exercise modes and a multiple-choice question.
- Grammar menu is translated and responsive.
- Two-browser duel simulation from 3.5 repeated against 4.0: invitation/acceptance, both completing 10 questions, final 9–10 and correct winner; latest result appears in lobby after restart.

### Real Supabase read-only checks
- **15 existing users**, **4 historic duels**, **0 unfinished duels**, **1,722 canonical answers** at the verification point.
- Authenticated participant can access server grading RPC; anonymous grading and direct authenticated duel UPDATE remain disallowed.
- RLS/permissions remain in place; no production-user data was deleted or rewritten for this release.

## Boundaries and outstanding work

1. **True two-account signed-in Supabase Realtime E2E remains unverified.** Browser tests used mocked signed-in sessions/API state. The previous staging script explicitly requires two safe QA accounts and refuses the production project. We did not create or manipulate real customer credentials.
2. Supabase Free remains on its current plan. The Security Advisor reports `auth_leaked_password_protection` warning, a hosted option requiring appropriate paid capabilities. No billing changes were made.
3. The new PNG assets are glossy, shaded 2.5D-style icons, **not** a full bespoke character/illustration set for every page. Existing emoji-style content may remain on less frequently used screens.
4. The spaced review schedule is a lightweight date-based heuristic, not a certified SuperMemo/FSRS implementation.
5. The exercise smoke test validated menu visibility and one multiple-choice interaction, not every path of all eight mini-games.
6. No claim is made that scripted cheating or denial-of-service attacks are fully prevented; backend quotas and server grading should still be monitored.
7. All measurements relate to the tested build; real-world device and network performance may vary.

**Release gate:** only assign the production hostname after the exact feature commit builds successfully, GitHub Actions passes, core browser checks pass, and the production Vercel deployment reports READY.
