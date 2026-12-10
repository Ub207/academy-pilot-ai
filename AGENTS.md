# AcademyPilot AI — Agent Quickstart

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start local dev server (http://localhost:3000) |
| `npm run build` | Next.js production build |
| `npm run start` | Run production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |
| **Order matters**: `typecheck` → `lint` → `build` |

## Modes

- **Demo Mode** (default): Works with no credentials. Data persists in browser localStorage (`ap-leads`, `ap-settings`). No API keys required.
- **Connected Mode**: Requires Supabase credentials. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY` legacy). See `.env.example`.

## Environment

- Copy `.env.example` to `.env.local` — edit only the vars you need.
- **Never** add `OPENAI_API_KEY` to `NEXT_PUBLIC_` prefix; it must stay server-side only.
- Core demo runs without any environment variables.
- For Connected Mode, also see `DEPLOYMENT.md` Supabase setup steps.

## Quality Checks (verify in this order)

1. `npm run typecheck` — `tsc --noEmit`
2. `npm run lint` — `eslint .`
3. `npm run build` — `next build`

All three must pass before committing. Verified passing on Dec 2, 2026 with Next.js 15.5.29.

## Architecture Entry Points

- **`src/app/page.tsx`**: Dashboard / landing page (Demo Mode root)
- **`src/app/api/reply/route.ts`**: AI reply generator — Zod-validated, optional OpenAI, deterministic template fallback. Returns `{ reply, mode }` where `mode === 'ai'` only when OpenAI key is configured and user is signed in.
- **`src/lib/academy-data.ts`**: Core types (`Lead`, `LeadStatus`, `SettingsData`, `FollowUpEvent`), demo data, DB helpers (`createLeadRecord`, `updateLeadRecord`, `deleteLeadRecord`, `fetchAcademyWorkspace`, `createFollowUpEvent`, `saveAcademySettings`).
- **`src/lib/supabase/config.ts`**: Reads Supabase config from env; returns `null` if no creds → app falls into Demo Mode.
- **`src/app/login/page.tsx`**, **`src/app/auth/callback/route.ts`**: Supabase auth flow (Connected Mode only).
- **`supabase/migrations/`**: 4 migrations (base schema → membership security → follow-up history + trial integrity → optional student details). Not applied remotely; apply only after approval (`DEPLOYMENT.md:67-76`).

## Tenant Safety (RLS)

- RLS enabled on all application tables (`academies`, `leads`, `trials`, `follow_up_events`).
- Tables are tenant-scoped by `academy_id`; composite foreign keys `(lead_id, academy_id)` prevent cross- academy references.
- `anon` has **no** table privileges; only `authenticated` operations allowed via policies.
- **Never** expose a `service_role` key in the browser or `NEXT_PUBLIC_` variables.

## OpenAI / Template Fallback

- Set `OPENAI_API_KEY` in `.env.local` (server-side only) to enable AI reply drafting.
- Without a key, or on failure, the assistant produces clearly labeled **Template Mode** drafts (see `src/app/page.tsx:54`).
- Every response is editable; the app never sends messages automatically.
- When a key is configured, AI drafting requires a signed-in Supabase user (`src/app/api/reply/route.ts`).

## Supabase Migrations — Critical Notes

Migration files in `supabase/migrations/` define the schema. On Dec 2, 2026, the remote project had **zero** migrations applied.

- Review migration summary in `DATABASE_GUIDE.md:219-223`.
- Apply only after approval: `npx supabase@latest db push` (DEPLOYMENT.md:70).
- After approval, add `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel, then deploy the `feature/supabase-integration` branch.
- Do not claim migrations are applied or production-tested before the approval+verification sequence is complete.

## .env handling

- `.env.example` documents all optional vars. Core demo works without any of them.
- Add `.env.local` edits only for the features you want to enable (OpenAI key, Supabase creds).
- Commit `.env.local` changes only if they are meant to be shared; otherwise keep them local.