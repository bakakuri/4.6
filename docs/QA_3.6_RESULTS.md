# LinguaMaster 3.6 — Authentication, Staging QA & Inner UI Audit

**Date:** 2026-11-28  
**GitHub:** bakakuri/4.6  
**Supabase:** Fullstack / 4.6 — bxnuxahaowecewtmstju  
**Vercel:** 4-6 / ucxouri.vercel.app

## Work completed

1. **Recovery request:** The sign-in screen now includes a Georgian "Forgot password?" flow with email validation, Supabase \`auth.resetPasswordForEmail\` and a generic response that does not disclose account existence. The redirect targets the current site's origin and path.
2. **Recovery completion:** Added \`PasswordRecoveryScreen.jsx\` and \`PASSWORD_RECOVERY\` auth-event handling in \`App.jsx\`. New-password matching/length validation, \`auth.updateUser\`, completion confirmation and subsequent explicit sign-out are implemented.
3. **Interior visual polish:** The profile, friends, settings and custom-vocabulary screens gained dedicated scoped styling, responsive spacing, card hover effects, keyboard focus rings and reduced-motion support. Recovery/login surfaces gained coordinated pastel/rounded-card styling.
4. **Staging-only E2E:** \`scripts/e2e-staging.mjs\` is an explicit **opt-in** integration test for a separate seeded Supabase staging project, using two dedicated QA account credentials supplied through environment variables. It refuses to run against the known Production project ID and rejects duplicate QA account identities. It tests genuine Supabase Auth, a real Realtime INSERT event and a completed server-scored two-player match. **The live staging test has NOT been run** because a separate staging project and QA credentials are not connected.
5. **Regression guard:** Three Node.js safety tests ensure staging E2E cannot start without the explicit opt-in or against Production.
6. **Supabase defense in depth:** Dropped the obsolete direct UPDATE RLS policy for \`duels\`; authenticated clients already lack direct UPDATE table privileges. The private server grading RPC remains callable by authorized users.

## Verified checks

| Check | Result | Grounding |
|---|---|---|
| Static source audit | 41/41 PASS | Vercel/local build |
| Duel state tests | 9/9 PASS | Node.js |
| Staging harness safety tests | 3/3 PASS | Node.js |
| Bundle size budgets | 4/4 PASS | Vite build |
| Desktop logged-in page smoke | 12/12 PASS | Mocked session, Chromium 1440px |
| Mobile logged-in page smoke | 4/4 PASS | Mocked session, Chromium 390px |
| Recover-request form | PASS on 390px and 1440px | Mocked Auth recovery endpoint, no email sent |
| Registration tab and navigation | PASS on 390px and 1440px | Browser simulation |
| Direct duel UPDATE permission | denied | Real Supabase SQL |
| Authorized grading RPC | still granted | Real Supabase SQL |
| Historical duel records | 4 preserved | Real Supabase SQL |
| GitHub Actions | success | Run 46191529578 |

## Boundaries and what remains

- **Do not label real sign-in, email confirmation, reset-link delivery, new-password submission, and two-account WebSocket as certified E2E.** The recovery request was mocked in browser; end-to-end recovery link/callback was NOT verified with real email.
- Supabase Auth **URL Configuration** must include the production URL \`https://ucxouri.vercel.app\` as an authorized redirect (and preferably the Site URL) before recovery email links can be considered operational. This has NOT been independently confirmed. See https://supabase.com/docs/guides/auth/redirect-urls
- Running the staging E2E script **creates a completed test duel in the staging database**. It must not be run on Production. Use a dedicated project (with the same migrations, vocabulary, two QA users) and protected environment credentials. Do not paste credentials into chat.
- No production QA account was created, no real user's password was changed, and no testing emails were sent.
- Supabase Free plan still reports the disabled Leaked Password Protection security warning. Upgrading would require the account owner's informed billing decision, which was NOT made.
- 3.6 brings targeted inner-component polish; it does not imply every legacy screen was rebuilt from scratch or that every screen has custom 3D artwork.

## Running the isolated staging test (ONLY after explicit staging setup)

Set protected environment variables locally or in a private staging CI environment:

\`LM36_CONFIRM_STAGING=YES\`  
\`LM36_STAGING_URL\` (must be a different Supabase project than Production)  
\`LM36_STAGING_PUBLISHABLE_KEY\`  
\`LM36_QA_A_EMAIL\`, \`LM36_QA_A_PASSWORD\`  
\`LM36_QA_B_EMAIL\`, \`LM36_QA_B_PASSWORD\`

Then run \`npm run test:e2e:staging\`. Never add these values to the repository or frontend Vite environment.

## Safety

The release work did not delete any profiles, vocabulary, user progress, or stored historical duels. SQL work concerned only the obsolete duel UPDATE policy and verification queries.
