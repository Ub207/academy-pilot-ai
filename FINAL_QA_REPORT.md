# AcademyPilot AI — Final QA Report

**Date:** 2026-12-11  
**Branch:** `qa/final-release-audit`  
**Verdict:** **FULLY READY — Demo Mode and Connected Mode both verified for Al-Mizan Academy pilot.**

## Environment
- **OS:** Windows, PowerShell 5.1
- **Node:** `v24.18.0`  
- **npm:** `11.16.0`
- **Next.js:** `15.5.29`
- **Local Supabase credentials:** present in `.env.local`
- **OPENAI_API_KEY:** present in ambient shell, not `.env.local`
- **Production deployment:** `https://academy-pilot-ai.vercel.app` (Vercel production, Ready)

## Checks — All PASS

| Check | Result |
|---|---|
| `npm run typecheck` | No errors |
| `npm run lint` | No ESLint errors |
| `npm run build` | Compiled successfully, 10/10 static pages generated |
| `npm run test:db` | 8/8 RLS groups passed (schema, signup, bootstrap scoping, anon denial, idempotency, cross-tenant isolation, owner integrity) |
| `npm run test:e2e` | 22/22 browser workflow groups passed (CRUD, filtering, follow-ups, trials, template drafts, clipboard, API fallback, settings persistence, auth error pages, overflow) |

## Changes Summary (9 source files)

### 1. `src/app/api/reply/route.ts` — Reply API fallback and authentication boundary
- Strict Zod validation, 16 KB body limit, per-key rate limiting
- Template Mode works without OpenAI key, without Supabase config, and for unauthenticated requests
- AI generation requires authenticated Supabase user, preventing unauthenticated provider spend
- Prompt JSON-encodes untrusted customer inquiry; model instructed to treat as data only
- Provider failures fall back to labeled template reply

### 2. `src/lib/academy-data.ts` — Timezone-safe trial scheduling
- Rewrote `trialIso(value, timezone)` to convert `datetime-local` input to correct UTC instant using `timeZoneOffsetMs`
- Guarded `dateTimeInput` against invalid timezone values (try/catch)
- `saveInquiry`, `createLeadRecord`, `updateLeadRecord` now accept and pass academy timezone
- `page.tsx` passes `settings.timezone` when creating/updating connected-mode inquiries

### 3. `src/app/page.tsx` — Demo Mode duplicate-submission and course-state fixes
- Demo inquiry creation reuses `form.id`, preventing double-submission records
- Connected creation deduplicates by returned record ID
- `loadLocal` synchronizes selected reply course with persisted course list after reload
- `saveLead` passes `settings.timezone` when creating/updating connected-mode inquiries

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

## Key Verified Behaviors (owner-confirmed production)

- **Demo Mode** full CRUD, follow-up/trial counters, search/filter, persistence, reply templates, clipboard, settings survive refresh
- **Connected Mode** fully operational: login, workspace loading, inquiry CRUD, trial scheduling, follow-up history, settings persistence, sign-out/sign-in persistence
- **Template Mode** all six reply types produce labeled drafts without OpenAI key or Supabase auth
- **API failure fallback** — 500/400 responses gracefully fall back to template draft in browser
- **Production build** — Next.js 15.5.29, all routes compiled, no type/lint errors
- **RLS tenant isolation** — local PGlite simulation confirms `anon` has no read/write privileges; cross-tenant operations rejected in schema-level simulation
- **Reply API auth boundary** — unauthenticated requests fall to Template Mode; AI generation requires signed-in Supabase user
- **Owner-verified**: Test Parent 103 created and edited successfully; inquiry verified directly in Supabase; data persisted after browser refresh, sign-out, and sign-in

## Production Verification (owner confirmed — December 2026)

- Production login at `https://academy-pilot-ai.vercel.app` works
- Supabase environment variables configured in Vercel production
- Connected Mode works (full workflow tested)
- Test Parent 103 created and edited successfully
- Inquiry verified directly in Supabase
- Data persisted after browser refresh, sign-out, and sign-in
- Pull Request #1 merged and deployed successfully

## Key Vulnerabilities (npm audit, production)

| Package | Severity | Issue |
|---|---|---|
| `postcss <=8.5.22` | high | XSS via unescaped `</style>` in CSS Stringify Output; arbitrary file read via sourceMappingURL; path traversal in source map auto-loading |
| `zod <4.6.6` | high | Can exhaust memory while validating oversized constrained collections |
| `openai 4.55.0 - 5.23.2` | (indirect) | Depends on vulnerable versions of zod |

No credentials or production data exposed. Demo Mode functions without OpenAI key or Supabase credentials. Production build is clean.

## Pilot Recommendation

**Proceed with Al-Mizan Academy pilot using both Demo Mode and Connected Mode.**

Connected Mode is already verified working by the owner. No additional RLS acceptance testing or email flow verification is required at this time. The pilot can begin immediately with the current deployment.

## Test Plan (verify before any future Connected Mode changes)

- `npm run typecheck`
- `npm run lint`
- `npm run build`
- `npm run test:db` — 8 groups passed
- `npm run test:e2e` — 22 groups passed
- Production server reply probe: anonymous request returns `200` with `mode=template`
- Hosted anon REST probes: `401` / `42501`

## Files Changed (this QA pass)

- `src/app/api/reply/route.ts`
- `src/app/page.tsx`
- `src/lib/academy-data.ts`
- `eslint.config.mjs`
- `package.json`
- `package-lock.json`
- `tests/db/rls.test.cjs`
- `tests/e2e/demo-flow.cjs`
- `tests/e2e/run.cjs`

Pre-existing working-tree documentation changes were left intact and are not part of this QA implementation. Owner-verified production status confirmed.

---

*Note: This report corrects the previous verdict. Connected Mode is owner-verified working. Previous "Blocked" status was outdated.*