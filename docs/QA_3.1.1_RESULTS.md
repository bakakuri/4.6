# LinguaMaster 3.1.1 — Reliability & UI QA

Date: 2026-11-28
Scope: `bakakuri/4.6` → Supabase Fullstack/4.6 → Vercel 4-6.

## Changes

- Errors from `saveProgress`, `updateProfile`, `updateUserSettings`, and practice-queue writes now propagate to UI callers.
- Administrative helper writes now raise database errors instead of silently logging them.
- Theme and font preference persistence are owned by `ThemeContext`, not duplicated in both context and settings; failed writes roll back to the previous state.
- Settings screen now shows accessible error messages and uses a responsive two-column layout on desktop.
- Custom vocabulary fetch/add/delete errors are visible, and delete only removes a row from the UI after confirmed success.
- Added page error boundary with retry and back-to-home actions.
- Fifteen feature screens are lazy-loaded with a route loading indicator. Initial JS main bundle reduced from approximately 1,029 KB to 712 KB (uncompressed, according to Vercel Build).
- CSV export now escapes CSV fields and warns about a failed read/export. Reset-progress screen reports partial failure instead of falsely claiming success.
- Static build audit expanded with page-splitting and error-handling regression checks.

## Automated and browser QA

- GitHub/Vercel Preview Build: READY.
- Static audit: PASS (all checks).
- Isolated Playwright tests with mocked Supabase session and REST responses:
  - Desktop 1440px: 12/12 navigated pages; no JS errors or horizontal overflow.
  - Mobile 390px: 4/4 primary pages; no JS errors or horizontal overflow.
  - Flashcard flipped, easy rating requested progress write and XP RPC.
  - Theme change attempted profile PATCH.
  - Forced profile PATCH HTTP 403: theme reverted and a visible role=alert error appeared; no uncaught JS errors.
- Live Supabase: table names and relevant columns/policies inspected read-only. No customer records modified or deleted.

## Not a production E2E certification

Tests with mock accounts do not prove real email verification, signup, multi-user chat, duel transactions, production admin changes, or actual persistent-word save round trips.
Full authenticated E2E requires dedicated QA users and explicit production-test safeguards.

Remaining issues: initial JS main bundle still ~712KB, some legacy inner components retain inline CSS, per-page 3D art is incomplete, duels need server-authoritative scoring, and Supabase Leaked Password Protection remains a separate security-setting task.

## Deployment

Never remove or reset live user progress as part of these tests. Release only if Preview shows READY and authenticated production alias resolves to the intended commit.
