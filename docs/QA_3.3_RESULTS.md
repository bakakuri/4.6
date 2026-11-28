# LinguaMaster 3.3 — Server-validated Duel QA

Date: 2026-11-28
Application: `bakakuri/4.6`, `ucxouri.vercel.app`
Supabase project: `bxnuxahaowecewtmstju` (Fullstack/4.6)

## What changed

1. A private dictionary (`private.duel_answers`) contains the canonical Georgian answer for each language/word ID; the frontend has **no SELECT privilege** on it.
2. The dictionary was populated from `src/data/words.js`: **1,722 unique entries**, covering German (1000), Russian (600), English (50), Spanish (50) and French (22). Thirteen duplicate Spanish IDs were de-duplicated, retaining the **first** source entry, matching the UI's ID-based lookup.
3. `public.duel_answer_checked(p_duel_id,p_index,p_answer)` invokes a protected private validator that compares the submitted answer to the canonical entry. The client can no longer award a point by sending a Boolean flag.
4. The server serializes access with a row lock; validates the authenticated participant, active status, current question index, word ID, answer length, and correct answer; then advances exactly one question and recomputes winner upon both players completing.
5. The INSERT trigger now rejects duplicate IDs, unknown words, and word IDs belonging to a different language. Users cannot insert arbitrary challenge words.
6. Frontend selects only unique IDs, submits question index and answer text, and derives correct/incorrect feedback from the returned score.
7. After production verification, the legacy Boolean-answer RPC is disabled for client roles.

## Verified evidence

- Preview Build: **READY**, static source audit: **24/24 PASS**.
- Browser UI tests (mock Supabase session and REST data): 12 Desktop routes and 4 mobile routes navigated without uncaught JS errors or horizontal overflow.
- Mocked RPC browser tests:
  - Correct input `გამარჯობა`, index 0 => score 1; next question 2/10.
  - Wrong input `wrong answer`, index 0 => score 0; next question 2/10.
  - 10 answered questions => waiting for opponent.
- Real Supabase SQL transactional test (using simulated session identity with existing account IDs, **all test writes rolled back**): 
  - Duplicate-ID challenge rejected.
  - Nonparticipant cannot accept a duel.
  - Opponent accepts.
  - Incorrect answer records an attempt, not a point.
  - Resubmission of question index 0 rejected.
  - Challenger finished with 9/10; opponent with 10/10; server calculated opponent as winner.
- Table access: `authenticated` cannot SELECT canonical private answers; `anon` cannot invoke grading.
- Historical four closed duels preserved; testing did not create persistent duels or change user progress.

## What this does *not* prove

This is **server-side authoritative grading**, but not an uncheatable game. Because words and translations are visible to users, scripted clients can obtain correct answers; deterrents would include timed sessions, rate limits, and trusted question generation. Browser tests used a mocked authenticated user, not a real two-person sign-in with live WebSocket events. Live two-account E2E testing remains outstanding.

## Security adviser

A remaining `auth_leaked_password_protection` warning is unrelated to duels. The hosted Supabase feature is available on **Pro and above** and must be enabled in project Auth settings (`Authentication → Sign In / Providers → Email`, label may vary). It cannot be enabled by a SQL migration.

Official documentation: https://supabase.com/docs/guides/auth/password-security

A private dictionary with RLS but no client policies may produce an informational lint; this is intentional because only the privileged, ownership-checked routine reads it.
