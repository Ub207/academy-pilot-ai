# Pull Request #2 — QA Release Hardening for AcademyPilot AI

## Summary
Final QA hardening for AcademyPilot AI: fixes reply API fallback/auth behavior, timezone-correct trial scheduling, and Demo Mode duplicate/course-state bugs; adds database/RLS and browser regression suites; verifies build and local tenant isolation. No new features. No production data modified. Demo Mode and Connected Mode both verified for pilot onboarding.

## Release Readiness Verdict
**Demo Mode: READY for Al-Mizan Academy pilot onboarding.**  
**Connected Mode: VERIFIED WORKING — Owner confirmed: production login works, Supabase environment variables configured, Connected Mode functional, Test Parent 103 created and edited successfully, inquiry verified in Supabase, data persisted after browser refresh/sign-out/sign-in, PR #1 merged and deployed.**

## Check Results

| Check | Result |
|---|---|
| `npm run typecheck` | PASS — no TypeScript errors |
| `npm run lint` | PASS — no ESLint errors |
| `npm run build` | PASS — Next.js 15.5.29, 10/10 static pages generated |
| `npm run test:db` | PASS — 8/8 RLS groups passed (schema, signup, bootstrap scoping, anon denial, idempotency, cross-tenant isolation, owner integrity) |
| `npm run test:e2e` | PASS — 22/22 browser workflow groups passed |

## Changes (9 source files)

### 1. `src/app/api/reply/route.ts` — Reply API fallback and authentication boundary
- Strict Zod validation (16 KB body limit), per-key rate limiting
- Template Mode works without OpenAI key, without Supabase config, and for unauthenticated requests even when OpenAI key exists
- AI generation requires authenticated Supabase user, preventing unauthenticated provider spend
- Prompt JSON-encodes untrusted customer inquiry; model instructed to treat as data only
- Provider failures fall back to labeled template reply
- Rate limit: 20 requests per 60s per key (in-memory, resets on restart)

### 2. `src/lib/academy-data.ts` — Timezone-safe trial scheduling
- Rewrote `trialIso(value, timezone)` to convert `datetime-local` input to correct UTC instant using `timeZoneOffsetMs`
- Guarded `dateTimeInput` against invalid timezone values (try/catch)
- `saveInquiry`, `createLeadRecord`, `updateLeadRecord` now accept and pass academy timezone
- `trialIso` now takes `(value: string, timezone: string)` — previously `(value: string)` — caller must pass timezone

### 3. `src/app/page.tsx` — Demo Mode duplicate-submission and course-state fixes
- Demo inquiry creation reuses `form.id`, preventing double-submission records
- Connected creation deduplicates by returned record ID
- `loadLocal` synchronizes selected reply course with persisted course list after reload (uses `nextSettings.courses.includes(prev)` check)
- `saveLead` passes `settings.timezone` when creating/updating connected-mode inquiries via `createLeadRecord`/`updateLeadRecord`

### 4. `eslint.config.mjs` — CommonJS test override
- Added `{ files: ["tests/**/*.cjs"], rules: { "@typescript-eslint/no-require-imports": "off" } }` so Node test files can use `require` without failing TypeScript lint rules

### 5. `package.json` — Test scripts and dev dependencies
- Added `test:db`, `test:e2e`, and `test` scripts
- Added `@electric-sql/pglite` and `playwright-core` dev dependencies

### 6. `package-lock.json` — Dependency lock file updated (auto-generated)

### 7. `tests/db/rls.test.cjs` — Database/RLS simulation suite (8 groups)
- All six migrations apply in order on a clean database
- Signup trigger provisions profiles, academies, and owner memberships
- Academy bootstrap is scoped to each authenticated owner
- `anon` has no read or write privileges on any application table
- Owner can create an inquiry, retry idempotently, schedule a trial, and log a follow-up
- Invalid trial state rolls the whole inquiry save back
- Second academy cannot read or modify first-tenant leads, trials, follow-ups, or settings
- Owner can still update own academy after cross-tenant attempts

### 8. `tests/e2e/demo-flow.cjs` — Browser regression suite (22 groups)
- Landing page and mobile dashboard at 390 px and 1366 px without horizontal overflow
- Inquiry create with optional student fields, follow-up, trial booking, and dashboard counters
- Search and status filtering
- Overdue follow-up classification
- Scheduled trial date/status rendering
- Inquiry edit, enrollment, trial completion, and counter updates
- Trial status persistence
- Browser refresh persistence for inquiries, optional fields, notes, and trials
- Inquiry delete
- All six reply types generate labeled Template Mode drafts
- Academy name and configured trial duration in template drafts
- Exact clipboard copy and clear behavior
- API 500 fallback to template draft
- API 400 validation message surfaced to the user
- Academy settings and courses survive refresh
- Updated name, pricing, and trial duration appear in new reply drafts
- Reset to sample data restores the demo workspace
- Anonymous connected access redirects to sign-in
- Invalid confirmation, callback, and reset links fail safely with guidance
- No browser page errors or console errors during the workflow

### 9. `tests/e2e/run.cjs` — Dev server starter + browser suite runner
- Starts Next dev on port 3110, waits for readiness, runs the browser suite, and stops the server

## Test Plan (verify before any future Connected Mode changes)

- `npm run typecheck`
- `npm run lint`
- `npm run build`
- `npm run test:db` — 8 groups passed
- `npm run test:e2e` — 22 groups passed
- `npm run build`
- Production server reply probe: anonymous request returns `200` with `mode=template`
- Hosted anon REST probes: `401` / `42501`

## Production Verification (owner confirmed — December 2026)

- Production login at `https://academy-pilot-ai.vercel.app` works
- Supabase environment variables configured in Vercel production
- Connected Mode functional (full workflow tested: login, workspace loading, inquiry CRUD, trial scheduling, follow-up history, settings persistence, sign-out/sign-in persistence)
- Test Parent 103 created and edited successfully
- Inquiry verified directly in Supabase
- Data persisted after browser refresh, sign-out, and sign-in
- Pull Request #1 merged and deployed successfully

## Files Changed (this PR)

- `src/app/api/reply/route.ts`
- `src/app/page.tsx`
- `src/lib/academy-data.ts`
- `eslint.config.mjs`
- `package.json`
- `package-lock.json`
- `tests/db/rls.test.cjs`
- `tests/e2e/demo-flow.cjs`
- `tests/e2e/run.cjs`

Pre-existing working-tree documentation changes (AGENTS.md, DEMO_SCRIPT.md, DEPLOYMENT.md, HACKATHON_SUBMISSION.md, README.md) are left intact and are not part of this QA implementation.

## Verification (run before merge)

```powershell
npm run typecheck
npm run lint
npm run build
npm run test:db
npm run test:e2e
```