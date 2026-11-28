# LinguaMaster 3.5 — QA, Security and Performance Release Report

**Date:** 2026-11-28  
**Repository:** `bakakuri/4.6`  
**Supabase:** `Fullstack / 4.6` — `bxnuxahaowecewtmstju`  
**Vercel:** `4-6`, production domain: https://ucxouri.vercel.app

## Release contents

- Monotonic duel-state reconciliation: older WebSocket messages or HTTP responses cannot revive a closed match, rewind answered questions, or reduce already-recorded scores.
- The previous match result appears in the duel lobby, including after reloading the application.
- Explicit offline indication and existing automatic reconnect/manual refresh remain available.
- A limited invitation cooldown: 15 seconds between outgoing invites, with a maximum of eight invitations in a rolling 10-minute window. These checks complement the existing one-unfinished-duel-per-participant guard, and use an index on challenger/time.
- Responsive visual refinements for duel history and offline state.
- A deterministic source audit, automated duel unit tests, and explicit bundle-size budgets run on every Vite build.
- GitHub Actions quality workflow checks pushes and pull requests, without requiring production credentials.
- The login and site branding now display version 3.5.

## Verified QA

| Test | Result | Environment |
|---|---|---|
| Source audit | **35/35 PASS** | Local + Vercel Preview |
| Duel unit suite | **9/9 PASS** | Node.js |
| Ordered/stale duel state reducer | **20,000 events** processed | Pure deterministic stress simulation, not 20,000 connected clients |
| Desktop routes | **12/12 PASS** | Chromium, mocked Supabase |
| Mobile primary tabs | **4/4 PASS** | Chromium, mocked Supabase |
| Complete two-player duel | **9:10**, correct winner | Two isolated Chromium browser sessions, mocked Supabase |
| Result after restarting and reloading | **PASS** | Mocked Supabase |
| Offline indicator | **PASS** | Browser-simulated offline event |
| GitHub Actions | **success** | [Workflow run 46190140546](https://github.com/bakakuri/4.6/actions/runs/46190140546) |
| Invitation cooldown and simultaneous match guard | **PASS** | Real Supabase SQL, transaction rolled back |
| Anonymous duel list | **HTTP 200, empty array** | Real Supabase REST, publishable key |
| Anonymous grading RPC | **HTTP 401** | Real Supabase REST, publishable key |
| Unknown-user login attempt | **HTTP 400** | Real Supabase Auth, no user created |

### Bundle budgets (on-disk UTF-8 byte sizes)

| Asset | Produced size | Gzip | Limit |
|---|---:|---:|---:|
| Initial JS | 434.8 kB | 123.3 kB | 470 kB |
| Initial CSS | 50.6 kB | 11.3 kB | 80 kB |
| Grammar route | 148.7 kB | 34.1 kB | 170 kB |
| Vocabulary catalog | 423.1 kB | 107.8 kB | 450 kB |

## Data integrity

The four existing historic duels remain intact. SQL QA simulated authenticated identities inside deliberately rolled-back transactions; no durable test duels, new real test users, user-progress modifications, or user deletions were performed. The production schema gained an index and an updated, rate-limited invitation guard.

## Remaining limitations

1. **Real two-account Auth + WebSocket E2E is not certified.** The browser tests used mocked authenticated users/API and the SQL tests used simulated JWT identity in a transaction. The application has no accessible dedicated real test-user credentials, and a Supabase testing branch is not currently configured. No real new QA users were created on Production.
2. The Supabase organization is currently on the **Free** plan. The Security Advisor still flags **Leaked Password Protection** as disabled; the hosted feature requires an eligible paid plan. No billing plan changes were made.
3. The 20,000-event stress test is a reducer simulation. It is **not** a 20,000-user live WebSocket, database, or capacity benchmark. Capacity testing would require a separate environment and monitoring.
4. Invitation throttling is not a replacement for abuse monitoring and server-level quota management.

**Release rule:** Only promote after Vercel Preview is READY, browser tests pass, and GitHub Actions is green; verify Production SHA and domain alias afterward.
