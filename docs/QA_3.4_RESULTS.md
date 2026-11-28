# LinguaMaster 3.4 — Realtime reliability and multiplayer QA

Date: 2026-11-28  
Repository: `bakakuri/4.6`  
Vercel project: `4-6`; production hostname `ucxouri.vercel.app`  
Supabase: `bxnuxahaowecewtmstju` (Fullstack / 4.6)

## Changes delivered

- New `src/utils/duelSync.js` pure state reducer: separates incoming/outgoing invitations, active/waiting/completed states, per-player answers and scores, and rejects stale or unrelated updates.
- `DuelScreen` now subscribes to new incoming INSERT events and both participants' UPDATE events while the screen is open.
- Fallback server reconciliation every 15 seconds while the tab is visible; also refreshes on WebSocket subscription, visibility restoration, network-online event and manual refresh.
- `getDuelById` retrieves the existing duel even if it has just completed, preventing lost results when an UPDATE event is missed.
- Local feedback is held for ~900 ms before advancing; remote and polling updates do not skip the user's immediate result animation.
- Visible connection-status strip and accessible refresh control, responsive desktop/mobile.
- PostgreSQL `private.duel_guard_insert` now acquires ordered transaction advisory locks for both participants and rejects a new challenge if either participant already has a pending/active duel. Existing records are preserved.

## Tests performed

### SQL / real Supabase, transactionally rolled back

- Inviting user A to user B succeeded with simulated session identity.
- A second concurrent-unfinished invitation from A to user C was rejected.
- An invitation from C to an already busy B was rejected.
- B could accept; A's incorrect first answer stayed at 0 points.
- A finished with 9/10; B finished with 10/10; B won.
- All test records were rolled back; no persistent QA users or duels were created.

### Browser / isolated, two mocked account sessions

- Two separate Chromium browser contexts: desktop (1440px) and mobile (390px).
- First player sent a challenge; second saw it after manual refresh, accepted, and first regained the active game after refresh.
- Both submitted 10 answers; test reached done with 9/10 vs 10/10, declaring correct winner.
- No uncaught JavaScript errors in this scenario.
- Separate tests triggered browser `online` and `visibilitychange` events and confirmed client reconciliation with mocked API.
- Unit tests for the pure duel reducer: 6/6 passed.
- Static audit: 30/30 passed; Preview Vercel build: READY.

## Security / existing data

- Four historic duel records are preserved; no pending/active duels existed at audit time.
- `duels` is in `supabase_realtime` publication and participant-limited by SELECT RLS.
- Direct authenticated UPDATE on `duels` is revoked; legacy Boolean-scoring RPC is revoked.
- The authoritative answer dictionary remains in a private schema without direct client SELECT.
- Security Advisor still reports Auth Leaked Password Protection disabled. An information-level lint for private answer dictionary RLS with no client policy is expected.

## What remains NOT proven

**This is not live two-person WebSocket End-to-End certification.** Two-browser tests mocked auth/API responses and verified UI behavior and recovery; SQL tests exercised the actual Supabase functions with simulated identity inside a rolled-back transaction. Without dedicated real QA account credentials, the real logged-in WebSocket delivery, token refresh and two-person production login were not exercised.

Future testing should use two explicitly authorized isolated QA accounts to validate real signup, token refresh, Realtime delivery, disconnected/online recovery, and cross-session result consistency. No actual user accounts or progress were modified during QA.
