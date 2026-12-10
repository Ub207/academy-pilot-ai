> Release status: Migrations 001?003 applied; optional student details migration 004 is applied. Authentication, persistence, isolation and deployment of the integration remain unverified. Public production is the existing demo.

﻿# AcademyPilot AI technical handover

Last verified: December 2, 2026 (Pakistan Standard Time)

## 1. Public application and deployment

| Item | Verified value |
|---|---|
| Production application | https://academy-pilot-ai.vercel.app |
| Vercel project dashboard | https://vercel.com/ubaid-ur-rahmans-projects-6b672f56/academy-pilot-ai |
| Vercel deployments | https://vercel.com/ubaid-ur-rahmans-projects-6b672f56/academy-pilot-ai/deployments |
| Vercel environment variables | https://vercel.com/ubaid-ur-rahmans-projects-6b672f56/academy-pilot-ai/settings/environment-variables |
| Latest inspected Vercel deployment | `dpl_CuU4MC5k1VSqGMQ4HdRf7LBJuNPE` |
| Deployment status | Ready, production |

The production URL returned HTTP 200 and the expected AcademyPilot AI landing page in this session. The live deployment is still the local-storage Demo Mode build from `main`.

## 2. Source control

| Item | Verified value |
|---|---|
| GitHub repository | https://github.com/Ub207/academy-pilot-ai |
| Current local branch | `feature/supabase-integration` |
| Current local commit | `2a277e1e3999d6e10bf4ae0e136ae602ee2af760` |
| Remote `main` | `2a277e1e3999d6e10bf4ae0e136ae602ee2af760` |
| Remote feature branch | Not pushed yet |

The integration work described in this handover is in the working tree and is not yet committed. The feature branch therefore has no new commit hash until approval is given and the changes are committed.

## 3. Supabase project

| Item | Verified value |
|---|---|
| Dashboard | https://supabase.com/dashboard/project/mjvnjevcpwgnwnbgoudz |
| Project reference | `mjvnjevcpwgnwnbgoudz` |
| Project name | `academy-pilot-ai` |
| Region | Southeast Asia (Singapore) |
| API URL | https://mjvnjevcpwgnwnbgoudz.supabase.co |
| Table Editor | https://supabase.com/dashboard/project/mjvnjevcpwgnwnbgoudz/editor |
| Authentication users | https://supabase.com/dashboard/project/mjvnjevcpwgnwnbgoudz/auth/users |
| SQL Editor | https://supabase.com/dashboard/project/mjvnjevcpwgnwnbgoudz/sql/new |
| Schema area and visualizer | https://supabase.com/dashboard/project/mjvnjevcpwgnwnbgoudz/database/schemas |

The Supabase CLI confirmed that this project is linked. On December 2, 2026, `npx supabase@latest migration list --remote` showed both checked-in migrations as unapplied.

These dashboard links are administrative. Do not give customers database or authentication dashboard access. Customers should receive only the public application URL.

## 4. Application routes

| Route | Purpose | Current deployment |
|---|---|---|
| `/` | Landing page and local Demo Mode workspace | Live |
| `/?mode=connected` | Protected account-backed workspace | Integration branch only |
| `/login` | Signup, sign-in, and password-reset request | Integration branch only |
| `/reset-password` | Set a new password after a recovery link | Integration branch only |
| `/auth/callback` | Supabase code exchange and redirect | Integration branch only |
| `POST /api/reply` | Validated template or optional AI draft endpoint | Live |

## 5. Database architecture

The application uses these tables:

- `auth.users`: Supabase-managed authentication identities.
- `public.profiles`: one profile per user.
- `public.academies`: academy settings and owner reference.
- `public.academy_memberships`: owner/admin/member roles per academy.
- `public.leads`: adult-contact-level student inquiries.
- `public.trials`: one optional trial per lead, with a composite tenant-safe reference.
- `public.follow_up_events`: append-only follow-up history for a lead.

Key security properties:

- The onboarding trigger creates a profile, academy, and owner membership for each new user.
- Academy owners are unique per user.
- `leads (id, academy_id)` is unique.
- `trials (lead_id, academy_id)` references `leads (id, academy_id)`, preventing cross-academy trial links.
- `follow_up_events (lead_id, academy_id)` uses the same tenant-safe reference.
- RLS is enabled on every application table.
- `anon` table privileges are revoked.
- `authenticated` receives explicit, policy-backed privileges.
- Follow-up history is readable and insertable by academy members, but not updateable or deletable through the browser Data API.
- No service-role key is present in the application or `.env.example`.

See [DATABASE_GUIDE.md](DATABASE_GUIDE.md) for the ER diagram, policies, SQL examples, and record-tracing workflow.

## 6. Environment variables

| Name | Scope | Required | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | For Connected Mode | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | For Connected Mode | Public `sb_publishable_...` key. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Legacy fallback | Used only when the publishable key is absent. |
| `OPENAI_API_KEY` | Server only | Optional | Enables AI drafting for signed-in users. Never use `NEXT_PUBLIC_`. |
| `OPENAI_MODEL` | Server only | Optional | Defaults to `gpt-4o-mini`. |

No service-role key is stored in the repository. Do not add one to Vercel public variables or the browser.

Local `.env.local` currently contains the two Supabase variables. No OpenAI key is configured locally. Vercel production currently has no environment variables.

## 7. Local development and deployment commands

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npm.cmd start
```

Supabase:

```powershell
npx supabase@latest migration list --remote
npx supabase@latest db push
```

Run `db push` only after explicit approval. Do not reset or delete remote data.

Vercel:

```powershell
npx vercel@latest project ls
npx vercel@latest inspect https://academy-pilot-ai.vercel.app
npx vercel@latest env ls --environment production
```

## 8. Verified test results

Executed successfully in this session:

- `npm.cmd run typecheck`: passed.
- `npm.cmd run lint`: passed.
- `npm.cmd run build`: passed with Next.js 15.5.29.
- Local production-server browser acceptance test: 12/12 checks passed.
- Live production page: HTTP 200.
- Live `POST /api/reply`: HTTP 200 with `mode=template` and a non-empty draft.
- Supabase CLI project list: linked project found.
- Supabase remote migration list: all migrations shown as unapplied.
- Vercel deployment inspection: production status Ready.
- Vercel production environment list: no variables configured.

Not yet executed because they require the approved remote migration and fictional test accounts:

- Remote database CRUD.
- Cross-device persistence.
- Authentication end to end.
- Password recovery end to end.
- RLS enforcement with authenticated users.
- Cross-academy isolation.
- Unauthorized Data API access checks.

Docker is unavailable in this environment, so local Supabase database tests could not be started. Do not claim these tests passed until they actually run.

## 9. Known limitations and remaining work

- The remote database has no applied migrations.
- The feature branch is not merged, pushed, or deployed.
- Connected Mode has not been tested against the live Supabase database.
- Email confirmation and redirect settings must be configured in Supabase Auth before authentication testing.
- Vercel production has no Supabase environment variables.
- Follow-up history is implemented for Connected Mode; it does not persist in Demo Mode.
- No billing, WhatsApp/email integration, automated sending, or multi-staff invitation UI is implemented.
- The hackathon submission package is prepared, but no submission receipt or organizer confirmation is recorded.
- A demo video still needs to be recorded and uploaded.

## 10. Hackathon submission status

Repository: https://github.com/Ub207/academy-pilot-ai

Live demo: https://academy-pilot-ai.vercel.app

`HACKATHON_SUBMISSION.md` is prepared. There is no evidence in the repository or this session that the submission was actually sent. Treat the hackathon status as **prepared, not confirmed submitted**. The existing working Demo Mode deployment should remain available while database integration is pending.

## 11. User training

See [USER_TRAINING.md](USER_TRAINING.md) for a Roman Urdu guide covering registration, academy setup, inquiries, replies, follow-ups, trials, enrollment, Supabase record inspection, and a live demonstration flow.

## 12. Security rules for handover

- Share only the public application URL with academy owners.
- Keep Supabase, Vercel, GitHub administration, and SQL access limited to the project owner.
- Never share database passwords, access tokens, OTP codes, service-role keys, or API secrets.
- Use fictional people and fictional contact details in every test.
- Review a draft before sending; AcademyPilot AI never sends messages automatically.
