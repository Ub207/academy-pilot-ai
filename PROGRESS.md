## Checkpoint 2026-12-06 11:11 UTC (16:11 PKT) — hosted persistence + isolation PASS, auth email flows still manual

- Hosted persistence and two-account isolation PASS using real user-scoped sessions. Test sessions were obtained only through Supabase admin `generate_link` (type `magiclink`); no email was sent. All reads/writes used the resulting user access tokens with the publishable key, so RLS was enforced. Fictional rows were created then deleted.
  - Baseline: A (`usmanubaidurrehman@gmail.com`, academy `4517d914-...`) = 1 lead; B (`hmsbkapakistan23@gmail.com`, academy `968b5fb4-...`) = 0 leads.
  - A insert readback = 1 row, name matched; B could not read A's new lead (0 rows); B insert into A's academy denied HTTP 403.
  - B insert readback = 1 row, name matched; A could not read B's new lead (0 rows).
  - Cleanup A and B = ok; post-cleanup counts restored to A=1, B=0.
- Simulated JWT-claim RLS check also PASS inside a rolled-back transaction: A saw 1 own-academy lead and 0 other-academy leads; B saw 0 leads total and could not see A's known lead. No data changed.
- Read-only Auth settings: `mailer_autoconfirm=false`, `disable_signup=false`, `external_email=true`. Email confirmation is required; no email provider diagnosis beyond timestamps because `auth.audit_log_entries` is empty.
- Password login/recovery status: BLOCKED for the two confirmed accounts because their passwords are not available (both DPAPI fixtures return `invalid_credentials`). The known password belongs to unconfirmed `usmanubidurrehman@gmail.com` (HTTP 400 `email_not_confirmed`), so a successful password login cannot be claimed. A real recovery email requires the owner's inbox plus browser continuity for PKCE; no new email was sent.
- Browser timeout investigation: `preview-auth-contract.cjs` PASS (429 alert without success, accepted status on 200, literal callback, invalid callback message; transport intercepted, no email) and `callback-regression.cjs` PASS (PKCE and OTP callback destinations). The previous locator timeout is not reproducible with the corrected `error_code`/`msg` fixture.
- No migration, build, deploy, config push, paid call, commit, or push. No secrets or email links printed. Manual owner confirmation/reset remains the only blocker for real email-flow acceptance.

## Checkpoint 2026-12-06 10:54 UTC (15:54 PKT) — session/RLS evidence, auth blocker narrowed

- Read-only Auth probe with existing DPAPI fixtures: `actual-qa1.dpapi` decrypts and matches `usmanubidurrehman@gmail.com` (HTTP 400 `email_not_confirmed`, so password is correct but account is unconfirmed). Both `qa-1.dpapi` and `qa-2.dpapi` return `invalid_credentials` for `usmanubaidurrehman@gmail.com` and `hmsbkapakistan23@gmail.com` in both mappings. No authenticated session could be created without user-entered passwords. No email was requested.
- Read-only hosted data: `hmsbkapakistan23@gmail.com` owns academy `online quran` (academy `968b5fb4-...`) with 0 leads; `usmanubaidurrehman@gmail.com` owns academy `alharam` (academy `4517d914-...`) with 1 existing lead; `usmanubidurrehman@gmail.com` owns fictional academy `d9f977a9-...` with 0 leads. Academies are distinct and membership role is owner for all three. This shows persisted hosted data exists but does not prove create/reload through a signed-in client.
- Auth timestamps: `usmanubaidurrehman@gmail.com` `recovery_sent_at=2026-12-06 09:01:58 UTC` (confirmation 2026-12-02); `hmsbkapakistan23@gmail.com` no recovery request (confirmed 2026-12-03, never signed in); typo QA1 confirmation requested 2026-12-06 08:06:49 UTC. `auth.audit_log_entries` is empty (0 rows, latest NULL), so rate-limit/delivery attribution is not available from DB logs.
- No writes performed to hosted data, no migration, build, deploy, config push, or email send this checkpoint. Next options: read-only Auth settings check, local callback regression test, and either simulated JWT-claim RLS check or explicit approval to obtain test sessions. Passwords and links remain unexposed.

## Checkpoint 2026-12-06 10:40 UTC (15:40 PKT) — read-only verification + contract test

- Callback allow-list verified read-only via `supabase config diff --remote --output-format json`. Remote `auth.additional_redirect_urls` contains exactly two preview callbacks: legacy `...ik54p4k9z.../auth/callback` and corrected `...jhist5el2.../auth/callback`. `auth.site_url` remains `http://localhost:3000`; no config write performed.
- Auth account status read-only: `usmanubaidurrehman@gmail.com` confirmed (created 2026-12-02, signed in 2026-12-02), `hmsbkapakistan23@gmail.com` confirmed (created 2026-12-03, never signed in), `usmanubidurrehman@gmail.com` unconfirmed (created 2026-12-06 08:06 UTC, confirmation email timestamp present). No resend requested.
- Corrected browser contract test `verification-pilot-20261206-035614/preview-auth-contract.cjs` PASS: literal callback, 429 alert without success, accepted status on 200, invalid callback message. Auth transport intercepted; no email sent. This verifies the locator fix and is UI-contract only, not inbox delivery.
- Next: real password sign-in using existing DPAPI fixtures (no email), then a single accepted recovery request only if no 429; hosted persistence/isolation only after two authenticated sessions exist. No migration, deployment, production change, paid service, or repo push performed.

## Hosted pilot verification — latest checkpoint

- Live user report checked: screen address usmanubaidurrehman@gmail.com is already confirmed, previously signed in December 2, recovery requested December 6 00:05 UTC. hmsbkapakistan23@gmail.com also confirmed, no prior sign-in. Earlier QA address usmanubidurrehman@gmail.com is a different spelling and unconfirmed. Last-hour Auth logs include one invalid_credentials match, zero matched email rate limit/unconfirmed/mail send errors; not attributed to an individual. Existing confirmed accounts should use Sign in, not repeat signup. Passwords must be entered privately by user.

- Current actual-inbox milestone: corrected preview callback added and verified, original allowed callback preserved. QA2 was already confirmed before this run. QA1 did not exist and was created once through the real Preview Chrome signup form. HTTP 200, confirmation timestamp present, exact redirect_to verified, accepted message visible. Fictional QA Owner One / Fictional QA Academy One. Await manual confirmation in persisted actual-qa1-browser profile. Do not resend while waiting. Password is Windows-user-encrypted in qa-user-secrets/actual-qa1.dpapi.
- Locator timeout diagnosed: intercepted fixture used code/message without the SDK's expected legacy error_code/msg response. Corrected fixture now passes Chrome 429 message, absence of success on failure, success on accepted response, exact recovery URL and expired callback state. This UI contract test sends no emails and does not prove inbox delivery.
- User's reported failure window is before 2026-12-06 00:22 UTC (05:22 PKT). Next work depends on manual QA1 confirmation and user-entered QA2 sign-in or requested recovery. Requests pending. No migration, build or deployment repeated.

- Current run: approved corrected preview /auth/callback added, old preview entry preserved. Scoped diff verified zero remaining declared changes. Actual controlled QA inboxes received, existing account status being checked before any email request. Site URL omitted from update. No migration/deployment repeated.

- Browser auth-message contract run ended with a locator timeout. Do not count UI error-message assertions as passed. Script verification-pilot-20261206-035614/preview-auth-contract.cjs intercepts Auth responses and sends no email. Investigate the failing locator when browser testing resumes. Real confirmation/password reset/data isolation remain unverified.

- Latest urgent-auth resume point: corrected preview READY at https://academy-pilot-jhist5el2-ubaid-ur-rahmans-projects-6b672f56.vercel.app, deployment dpl_9de4RUbDaGHwz84uHwGwmbpKH22P. Exact /auth/callback approval requested and still pending. Actual controlled QA emails pending. Retired placeholder fixtures must never be used again.
- Verified custom SMTP disabled and configured auth.rate_limit.email_sent=10 by scoped read-only comparison (0 updates against those declared settings). Prior 24-hour Auth log scan returned 18 entries, including 4 signup, 2 recover, 3 verify and 3 rate-limit matches. No delivery/bounce evidence. Aggregates are not attribution to the reporting user's request.
- Deployed code handles rate limits on recovery as well as signup/resend, displays request acceptance only after a successful response, and handles recovery session network errors. Typecheck, lint and local PKCE/OTP callback contract passed. Vercel build READY. Anonymous preview callback HTTP 302 reaches protection, authenticated CLI callback HTTP 307 reaches app login error.
- Next dependent action is add only the corrected preview callback after approval, preserving all existing entries, then verify real email flows with actual inboxes. Site URL remains localhost under the existing restriction. Until the corrected callback is allowed, new email testing is blocked. Customer SMTP setup needs separate approval and a verified sending domain.

- Corrected Preview submitted with exact callbacks, PKCE recovery routing, and updated auth error/success messages. New origin https://academy-pilot-jhist5el2-ubaid-ur-rahmans-projects-6b672f56.vercel.app. Requested separate approval for its exact /auth/callback. Hosted account aggregates: 3 users, 2 confirmed, 3 confirmation request timestamps, 1 recovery request timestamp. These counts do not identify the reporting user or prove inbox delivery. No email sent this run.

- Urgent auth incident: prior example Gmail aliases were placeholders. Retire those fixtures and supersede prior instructions to contact or retry them. No further email to either alias. Two actual controlled QA inboxes requested. Corrected Preview deployment approved, any newly generated callback hostname requires separate allow-list approval.

- **Resume here.** Final hosted count for the two approved aliases: 1 account, 0 confirmed. QA 1 awaits owner email confirmation. QA 2 was throttled twice, and no second account exists. No hosted parent or student records created. After user confirms, run the read-only confirmation count and sign into QA 1 with its existing DPAPI fixture. Do not resend QA 1 signup. Retry QA 2 after mail quota recovers.
- Protected preview browser demo PASS at 390px and 1366px: fictional parent creation, reload, edit to Enrolled, row read-back, no horizontal overflow or uncaught page errors. No account data involved. Updated PILOT_ONBOARDING.md with this scope. DEMO_SCRIPT.md contains the three-minute customer demo.
- Exact-callback fix PASS locally: typecheck, lint and `node verification-pilot-20261206-035614/callback-regression.cjs`. The last test is a local contract test with stubbed exchange responses. A corrected preview build is needed to verify real UI-generated emails. Existing immutable preview was not redeployed. Live AI remains untested; prior preview template test passed.
- Next read-only command after manual confirmation, from the repo root: `npx.cmd --cache .npm-cache supabase@latest db query --remote --read-only "select count(*) as confirmed from auth.users where email in ('example+academyqa1@gmail.com','example+academyqa2@gmail.com') and email_confirmed_at is not null"`. Production release, rollback, environment and security steps are in DEPLOYMENT.md. No change to production Site URL.

- QA 1 catalog: fictional label true, matching academy membership true, confirmed false. QA 2 retry also returned HTTP 429, no Retry-After header. Await confirmation and avoid repeated mail requests.
- Found exact-URL mismatch in shipped client: signup/resend/reset specified a next query and enabled SDK flow-ID appending. Installed Auth SDK matches redirect allow-lists including query. Updated src/app/login/page.tsx and src/lib/supabase/client.ts to send the literal callback; src/app/auth/callback/route.ts now routes recovery via exchanged PKCE flow metadata or verified recovery OTP type. Legacy callback handling retained. Local typecheck passed. Existing immutable preview still contains previous code. Expanded DEPLOYMENT.md with gated release and rollback procedure.

- Hosted signup via public Auth API using the exact allowlisted callback: QA 1 HTTP 200, identity issued and confirmation_sent_at present. Asked owner to confirm privately. QA 2 HTTP 429 over_email_send_rate_limit on first attempt. QA credentials stored only in ignored Windows-user-encrypted fixture files. Never print these or email links. Next check: read-only confirmation and fictional membership flags for just the two QA aliases, then retry QA 2 after the provider cooldown.

- Current run: received two controlled QA aliases. Added only the exact protected preview origin plus /auth/callback to the previously empty remote Auth redirect list. Scoped post-write diff passed. Site URL was omitted from the change. No backup, migration, build or deployment repeated. Next step: run hosted signup for Fictional QA Academy One and Two and inspect only sanitized Auth outcomes.

- Final read-back: both Supabase variables are scoped to Preview. Hosted function exists, runs as invoker, authenticated has EXECUTE and anon has no EXECUTE. No authenticated account workflow has been claimed. Resume with preview callback allowlisting and controlled test inboxes.

- Preview READY, deployment `dpl_AuMN88UUvbuq81QUrrgvmcm5R1je`, environment preview, Vercel authentication enabled. Through authenticated Vercel CLI: GET /login 200, /reset-password 200, signed-out /?mode=connected 307 to same-origin /login, missing-token /auth/callback 307 to same-origin error page. Preview POST /api/reply returned template mode with the expected 20-minute invitation. No paid provider call.
- FAIL email callback configuration: remote Auth site_url is http://localhost:3000 and additional_redirect_urls is empty. Scoped permission requested to allow only this preview callback. Two controlled QA inbox addresses also requested. No fictional account or inquiry created yet. Next read-only command after allowlisting: `npx.cmd --cache .npm-cache supabase@latest config diff --remote --output-format json` (inspect only the auth redirect fields, do not post full config). Confirm signup and recovery in the browser that initiated the flow.
- Added pilot onboarding checklist and verified commercial feature list in PILOT_ONBOARDING.md, plus three-minute Roman Urdu demo in DEMO_SCRIPT.md. Update verification scope after hosted acceptance.

- Preview was empty before configuration. Added both public Supabase settings in Vercel preview scope via stdin. Deployment submitted from an allowlisted source copy; no credentials, backups or QA fixtures included. Preview URL `https://academy-pilot-ik54p4k9z-ubaid-ur-rahmans-projects-6b672f56.vercel.app`. Next command: `node .npm-cache/_npx/67eb4586ca667318/node_modules/vercel/dist/vc.js inspect https://academy-pilot-ik54p4k9z-ubaid-ur-rahmans-projects-6b672f56.vercel.app`.

- Backup reread successfully, 34 entries. SHA-256 `8FD621BA46916D0929DE1CDB22AADF8DC551BF4B35E2FBDE5F5C329FE6B2C1ED`.
- Two fresh remote dry-runs showed only `202612060001_atomic_inquiry_save.sql`, zero seeds and roles. Applied exactly this migration to `mjvnjevcpwgnwnbgoudz` with approval. Remote history then matched all five local IDs. Do not reapply.
- Next command: `node .npm-cache/_npx/67eb4586ca667318/node_modules/vercel/dist/vc.js env ls --environment preview`. Preview deployment and hosted account workflow pending. Controlled fictional test inbox addresses requested. No paid AI call approved.

## December 6 pilot QA checkpoint (prior run)

- **Latest resume point** — local checks complete. Hold the pilot onboard until the hosted tests below pass. All commands below assume the repository root. Earlier checkpoints and December 2 records below are historical.
- PASS on the final client: `npm.cmd run typecheck`, then `npm.cmd run lint`, then `npm.cmd run build` (Next 15.5.29). No package test script. Chrome on the local production build passed unsigned redirect, signup form, callback/reset error states, demo CRUD create/update/refresh, dashboard counts, completed trial, template draft and empty state. Mobile navigation passed at 390px, overflow checked at 390px and 1366px. Zero browser console/page errors and empty server-error.log.
- PASS in isolated disk-backed PGlite PostgreSQL: all five migrations, real onboarding trigger with local auth schema fixture, two simulated authenticated identities, forced trial failure rolling back the inquiry, retry without duplication, enrollment, completed trial and follow-up history after database restart. Hosted GoTrue sessions, email confirmation, password recovery and two-account Data API access are still BLOCKED.
- Supabase remote dry-run showed exactly one pending migration, `202612060001_atomic_inquiry_save.sql`. Production root returns 200; login and callback return 404. Vercel needs NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to deploy Connected Mode. For real AI, an authorized server-only OPENAI_API_KEY and one approved provider call are outstanding.
- **Next command only after explicit migration approval:** `npx.cmd --cache .npm-cache supabase@latest db push --remote`. Verify with `npx.cmd --cache .npm-cache supabase@latest migration list --remote`. Fixture writes require separate approval and two controlled test inboxes. Run signup/confirmation, login, create/edit/refresh, trial and follow-up history, recovery, logout/relogin and isolation with those accounts. Verify redirect URLs and build a preview only after deployment approval. DEPLOYMENT.md includes the release sequence. No push, merge, deployment or remote data change in this run.
- Files touched this run: src/app/page.tsx, src/app/api/reply/route.ts, src/lib/academy-data.ts, src/lib/supabase/middleware.ts, supabase/migrations/202612060001_atomic_inquiry_save.sql, DEPLOYMENT.md and PROGRESS.md. Backup, browser.cjs, sql.cjs, local database fixtures and server logs are under the ignored verification-pilot-20261206-035614 directory.

### Earlier checkpoints from this run

- Remote catalog: all six application tables have RLS and policies, none grants SELECT to anon, auth onboarding trigger enabled. Vercel CLI confirmed no production env variables. Local .env.local loads both required public Supabase variables via Next.js.
- Found separate network writes for inquiries and trials. Added local-only migration 202612060001_atomic_inquiry_save.sql and switched src/lib/academy-data.ts to the transactional RPC. src/app/page.tsx reuses a form UUID on retry and skips settings writes on workspace load. The new migration requires approval before deploying this client. No remote changes performed.
- QA scripts in ignored verification-pilot-20261206-035614 folder. Next command: node verification-pilot-20261206-035614/sql.cjs (isolated local PostgreSQL).

- Read-only remote CLI confirmed all four migration IDs match local history. Auth settings HTTP 200, signup and email provider enabled, confirmation required. Anonymous zero-row leads request HTTP 401. Production GET / 200, /login and /auth/callback 404. Linked Vercel project academy-pilot-ai.
- Added server-side connected-workspace guard in src/lib/supabase/middleware.ts. Restored optional authenticated AI generation in src/app/api/reply/route.ts. Local OpenAI key absent. No paid request issued.
- Next command after these edits is npm.cmd run typecheck. Verify anonymous redirects and browser workflows against built app. No test script in package.json.

- Branch feature/supabase-integration. Pre-edit backup verification-pilot-20261206-035614/source.zip, 34 of 34 changed/untracked files.
- src/app/page.tsx now handles logout failures and navigates away on session loss to discard connected data and drafts.
- Historical migration notes conflict. Docker engine pipe unavailable. Remote fixture approval pending.
- Next command: npm.cmd run typecheck, then lint and build. Browser and remote checks pending.

Release update: Optional student fields migration 202612020001 was approved and applied remotely. Paid AI calls disabled in candidate; cloud-load fallback changed. Authenticated persistence and isolation tests remain outstanding.

# Progress

## December 2, 17:30 PKT: submission fallback

- Public demo returned HTTP 200 with AcademyPilot content. Use the browser-local demo for submission; connected authentication and persistence are not verified for release.
- A read-only remote aggregate showed one confirmed user, one profile, one academy, and one membership. It did not identify either email address. A filtered authentication-log scan did not find the checked error-code strings, so the reported signup root cause remains unknown.
- Added local signup diagnostics for safe error codes and messages. These changes are uncommitted and not deployed. Current lint was started but had not completed when recorded.
- Migrations 001 through 004 were previously applied; the optional student columns were confirmed remotely. Cross-tenant tests remain outstanding. No submission confirmation exists.

## December 2, 2026: remote migration update

- Confirmed linked project `mjvnjevcpwgnwnbgoudz`; before migration the public schema had no tables, auth had no user triggers, and there were zero auth users.
- Applied migrations `202612010001`, `202612010002`, and `202612010003` to the linked remote project with explicit user approval.
- Remote catalog confirms all six expected tables, RLS enabled on each, membership policies, indexes, and composite lead/academy foreign keys for trials and follow-up events.
- Lint, typecheck, and production build passed on the current uncommitted integration tree. Public demo returned HTTP 200.
- Remote grants and triggers need independent verification; real authentication, database workflow, tenant isolation, and production integration are not yet validated. Do not release connected mode until verified.
- GitHub CLI authentication is invalid; installed Vercel launcher is broken. Existing demo remains the fallback.

Last updated: December 2, 2026 (Pakistan Standard Time)

## Current state

- Branch: `feature/supabase-integration`
- Current commit: `2a277e1e3999d6e10bf4ae0e136ae602ee2af760`
- Remote `main`: `2a277e1e3999d6e10bf4ae0e136ae602ee2af760`
- Remote feature branch: not pushed yet
- Integration changes: present in the working tree, not yet committed
- Live demo: https://academy-pilot-ai.vercel.app (HTTP 200, Vercel production Ready)
- Supabase project: `mjvnjevcpwgnwnbgoudz` (linked, Singapore)
- Remote migrations: all three applied December 2, 2026.

## Completed

### Existing demo and deployment

- Confirmed the local workspace and GitHub repository.
- Fixed the missing `MessageSquareText` import, app icon, generated-artifact exclusions, trial-duration clamping, follow-up totals, and clipboard fallback.
- Preserved the original landing page, dashboard, local Demo Mode, and browser persistence.
- Pushed the original MVP and deployed it to Vercel's free plan at https://academy-pilot-ai.vercel.app.
- Verified the live deployment: HTTP 200, expected landing content, and `/api/reply` in Template Mode.

### Supabase architecture and security

- Added `202612010001_initial_schema.sql` with academies, leads, and trials.
- Added `202612010002_membership_security.sql` with profiles, academy memberships, onboarding trigger, membership-aware RLS, explicit grants, updated-at triggers, enrollment timestamp, and one trial per lead.
- Added `202612010003_follow_up_history_and_trial_integrity.sql` with:
  - Unique `leads (id, academy_id)`.
  - Composite `trials (lead_id, academy_id)` reference to `leads (id, academy_id)`.
  - `follow_up_events` table and index.
  - Member read and insert RLS policies.
  - Least-privilege grants for follow-up history.
- Revoked public execution of trigger helper functions.
- Added profile and academy onboarding backfill for existing authenticated users.

### Application integration

- Added browser/server Supabase clients, config, session-refresh middleware, and auth callback.
- Added signup, sign-in, sign-out, email confirmation handling, and password recovery.
- Added protected `/?mode=connected` workspace loading.
- Added account-backed lead CRUD, trial scheduling, enrollment status, and academy settings.
- Added connected-mode follow-up history UI and repository functions.
- Added loading, error, retry, and save states.
- Kept local Demo Mode available and prevented automatic browser-data upload.
- Disabled demo reset in Connected Mode so sample data cannot overwrite an account.
- Required a signed-in Supabase user for paid AI drafting when an OpenAI key is configured.
- Preserved clearly labeled Template Mode without credentials.

### Documentation

- Updated `README.md`, `DEPLOYMENT.md`, `DEMO_SCRIPT.md`, `HACKATHON_SUBMISSION.md`, and `.env.example`.
- Rebuilt `DATABASE_GUIDE.md` with the actual schema, RLS rules, admin links, SQL checks, Mermaid ER diagram, and record-tracing workflow.
- Rebuilt `PROJECT_HANDOVER.md` with verified links, environment names, commands, test evidence, limitations, and hackathon status.
- Rebuilt `USER_TRAINING.md` in Roman Urdu for academy owners and staff.

## Verification executed

- `npm.cmd run typecheck`: passed.
- `npm.cmd run lint`: passed.
- `npm.cmd run build`: passed with Next.js 15.5.29.
- Local production-server browser test: 12/12 checks passed.
- Live production URL: HTTP 200 with expected AcademyPilot AI content.
- Live `POST /api/reply`: HTTP 200 with `mode=template` and a non-empty draft.
- Supabase CLI project list: linked project found.
- Before applying, Supabase remote migration list showed all three migrations unapplied.
- Vercel deployment inspection: production Ready.
- Vercel production environment list: no environment variables.

## Not yet verified

These require the approved remote migration and fictional test accounts:

- Authenticated signup and email confirmation end to end.
- Password recovery end to end.
- Remote database CRUD and cross-device persistence.
- RLS enforcement with real authenticated tokens.
- Cross-academy isolation.
- Unauthorized Data API access.
- Deployed Connected Mode on Vercel.

Docker was unavailable, so local Supabase database testing could not start.

## Remaining work

1. Verify remote grants and triggers.
2. Test authenticated tenant isolation and persistence.
3. Configure Supabase Auth Site URL and redirect URLs.
4. Create two fictional accounts and run authentication, CRUD, RLS, and isolation tests.
5. Add Supabase environment variables to Vercel after approval.
6. Commit and push the feature branch.
7. Deploy a preview and repeat the Connected Mode smoke tests.
8. Merge and promote only after security verification passes.
9. Update the handover with the new commit hash, preview URL, and final production URL.
10. Record and upload the demo video; confirm the hackathon submission receipt.

## Blockers

- Real authenticated testing remains outstanding.
- Connected Mode deployment and merge await approval.
- Automated authenticated tests await an approved database and test-account setup.
- Hackathon submission is prepared but has no recorded confirmation.
