# LinguaMaster 3.1 — Browser QA & Data Contract Review

**Date:** 2026-11-28
**Target:** GitHub \`bakakuri/4.6\`, Supabase \`Fullstack/4.6\` (\`bxnuxahaowecewtmstju\`), Vercel \`4-6\`.
**Change branch:** \`feature/linguamaster-3.1-qa\`.

## Evidence / results

### Public site, real HTTP + real browser
- Production page returned **HTTP 200** on 390×844 and 1440×900.
- Login/registration tab switching and form appearance worked.
- No uncaught JavaScript exceptions or failed network requests observed in unauthenticated loading.

### Isolated browser journeys — mocked Supabase session and API
- Desktop 1440px: **12/12** primary menu screens loaded, including learning path, cards, grammar, exercises, dictionary, friends, duel, progress, settings, custom words, review, admin.
- Mobile 390px: **4/4** main tab screens loaded.
- No uncaught JS errors in those scenarios.
- After CSS fixes: **0 horizontal document overflow** on either width for the screens visited.
- Flashcard rotated; easy rating issued a mocked progress upsert and XP RPC request, and repeated-card counter updated.
- Theme toggle issued a mocked profile PATCH request and visibly changed mode.
- These are UI integration tests **with stubbed authentication and database responses**, not proof of a real authenticated session.

### Live Supabase data-contract checks
- \`public.practice_queue\` columns are \`id,user_id,lang,word_id,added_at\`; **no \`status\`** field.
- \`public.direct_messages\` stores \`receiver_id\`; **no \`recipient_id\`** field.
- Read-only HTTP calls to Supabase REST with its *publishable* key returned **HTTP 200 / empty arrays** for public profiles, practice_queue, word_progress, direct_messages, grammar_topics (anonymous role). No other user's rows were disclosed.
- No production user row was created, modified, or deleted by QA checks.

### Fixed in this patch
- Removed invalid \`status\` field from practice_queue upserts, lists and counts (including the legacy card screen).
- Fixed the direct message INSERT realtime filter to use \`receiver_id\`.
- Added CSS overflow containment and visual/accessibility refinement for all 3.1 feature screens on mobile and desktop.
- Added regression checks to the repository audit script (now **12/12** static checks).
- Preview Vercel Build and local Vite build succeeded.

## Limitations / follow-up

- **No real-user credentials were used:** therefore email verification, real sign-in, saved-card roundtrips with the live database, chat between two live accounts, live duels, file upload and admin permission changes are **not marked E2E-PASS**.
- Admin functionality needs an isolated real QA account with explicit permission and a second test account for multi-user workflows before launch certification.
- Original subcomponents still have inline styling in places; the 3.1 wrapper and a polish layer unify the experience, but bespoke 3D PNG assets and pixel-level audits remain outstanding.
- Large JS chunk warning remains (≈1.03 MB uncompressed); code-splitting and performance budgeting are recommended.
- Duel score submission remains client-driven; enforce authoritative, anti-cheat scoring before treating duels as a trusted competition.
- The last Supabase Security Advisor check warned that **Leaked Password Protection** is disabled.

## Safe release checklist

1. \`npm run build\` / \`npm run audit\` pass.
2. Vercel Preview reports READY.
3. Browser checks pass with mocked API.
4. Supabase schema matches client queries and anonymous API returns no user data.
5. Production points to the intended SHA after release.

No real user progress or accounts were reset or removed.
