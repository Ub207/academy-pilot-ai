# AcademyPilot AI

AcademyPilot AI is a local-first inquiry and follow-up workspace for online academies, tutors, Quran academies, and education businesses. It helps staff organize inquiries, draft personalized replies, schedule follow-ups and trial classes, and track enrollment. It does not automatically generate customers or send messages.

Repository: [github.com/Ub207/academy-pilot-ai](https://github.com/Ub207/academy-pilot-ai)  
Live demo: [academy-pilot-ai.vercel.app](https://academy-pilot-ai.vercel.app)

## Start the local demo

Requirements: Node.js 20+ and npm.

```powershell
npm.cmd install
npm.cmd run dev
```

Open the **Local** URL printed by Next.js. The dashboard opens in Demo Mode with Al-Mizan sample data. Records and settings persist in this browser's local storage. You can reset the sample data under Academy Settings.

No account, database, or API key is required for the core demo.

## Login and email link troubleshooting

On the development computer, start AcademyPilot from this repository with `npm.cmd run dev -- --port 3015` to use the same address as the verified local setup. Open [local sign-in](http://localhost:3015/login). Choose **Sign in** if you have already registered. If the form reports **Email not confirmed**, enter the same email, select **Resend confirmation email**, and open the newest message in the same browser.

### December 3, 2026 checks

| Address tested | Result | What it establishes |
| --- | --- | --- |
| Local AcademyPilot on port 3015, `/` and `/login` | Both returned HTTP 200 | The homepage and sign-in form were served by AcademyPilot. |
| Local AcademyPilot on port 3015, `/auth/callback` without a token | HTTP 307 to the login page, then HTTP 200 | The callback handles incomplete links. A successful account sign-in still requires a valid session. |
| Production demo on Vercel | HTTP 200 at `/`, HTTP 404 at `/login` and `/auth/callback` | The production build served the demo and lacked both authentication routes at the time of the check. |
| Protected Vercel preview, checked with project access | HTTP 200 at `/login`, HTTP 307 at `/auth/callback` without a token | Both routes are deployed. Completing an email sign-in still requires testing with a valid link. |

The reported local error showed Next.js 16.2.4 and a Geist-styled layout. Both matched a different running application that had no email callback route. AcademyPilot used Next.js 15.5.29. The console also showed an extra `__processed_…` attribute on the page body. Its source was unverified.

When testing email links, check the destination hostname and port. A phone opening a `localhost` link contacts the phone itself. For remote testing, use the deployed login page and configure its callback address in Supabase. See the [deployment guide](DEPLOYMENT.md).

## Connected Mode (optional)

The `feature/supabase-integration` build is available at the [Vercel preview login](https://academy-pilot-itmelskt3-ubaid-ur-rahmans-projects-6b672f56.vercel.app/login). Vercel requires project access to open this preview. It reached **Ready** on December 3, 2026. A complete email sign-in and authenticated workspace load still need verification. Remote database migrations require separate approval. Connected Mode uses the following public environment variables.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Legacy projects may use `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead. The app provides signup, sign-in, sign-out, email confirmation, password reset, tenant-scoped RLS, and account-backed leads, trials, follow-up history, and settings. Demo Mode remains available without credentials and never uploads browser records automatically.

## Working features

- Public landing page and responsive dashboard.
- Add, edit, and delete student inquiries with confirmation.
- Search and status filtering across inquiries.
- Follow-up tracking with due, overdue, and upcoming states.
- Trial class scheduling and trial status tracking.
- Academy profile, courses, pricing, language, tone, trial duration, and time zone settings.
- Editable reply drafts for six common inquiry scenarios.
- Browser persistence for leads and settings.
- Optional Supabase auth with signup, sign-in, sign-out, confirmation, and password recovery.
- Academy membership and tenant-scoped database access through RLS.
- Connected Mode for account-backed leads, trials, follow-up history, and academy settings.
- Tenant-safe composite references between leads, trials, and follow-up events.
- Mobile navigation and responsive layouts.

## AI replies and template fallback

Copy `.env.example` to `.env.local`, add `OPENAI_API_KEY`, and optionally set `OPENAI_MODEL` (defaults to `gpt-4o-mini`). Restart the dev server. The API key stays server-side.

Without a key, or if the AI provider fails, the assistant produces clearly labeled **Template Mode** drafts. Every response is editable; the app never sends messages automatically.

## Data and integrations

- **Local storage:** the running demo stores leads and settings in the browser. This is demo-only and provides no authentication, backup, or tenant isolation.
- **OpenAI:** optional server-side AI drafting through `src/app/api/reply/route.ts`.
- **Supabase:** Connected Mode uses Supabase Auth and tenant-scoped RLS through `src/lib/supabase` and `src/lib/academy-data.ts`. The migrations add profiles, academy memberships, onboarding, membership-aware policies, explicit grants, trial uniqueness, tenant-safe composite trial references, and follow-up history. The remote migrations are pending approval, so the deployed demo still operates in Demo Mode.
- **AI access:** when an OpenAI key is configured, AI drafting requires a signed-in Supabase user. Without a key, everyone receives clearly labeled Template Mode drafts.

## Quality checks

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

These checks passed on December 2, 2026 with Next.js 15.5.29. A local production-server browser test passed 12/12 checks covering the demo workflow, persistence, template drafts, auth-page rendering, protected Connected Mode redirect, mobile overflow, and console errors. The live production URL returned HTTP 200 and `/api/reply` returned Template Mode. Authenticated database, RLS, and cross-account tests still require the approved remote migration.

## Architecture

- `src/app/page.tsx`: responsive landing page, Demo Mode, and Connected Mode workspace.
- `src/app/login/page.tsx`, `src/app/reset-password/page.tsx`, `src/app/auth/callback/route.ts`: Supabase authentication flow.
- `src/lib/academy-data.ts`: demo data, mapping, and account-backed repository functions.
- `src/lib/supabase`: browser client, server client, config, and session-refresh middleware.
- `src/app/api/reply/route.ts`: Zod-validated server route; optional OpenAI integration and deterministic template fallback.
- `supabase/migrations`: tenant-aware schema, membership security, onboarding, grants, and RLS policies.

See [DEPLOYMENT.md](DEPLOYMENT.md), [DATABASE_GUIDE.md](DATABASE_GUIDE.md), [PROJECT_HANDOVER.md](PROJECT_HANDOVER.md), [USER_TRAINING.md](USER_TRAINING.md), [HACKATHON_SUBMISSION.md](HACKATHON_SUBMISSION.md), and [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for setup, administration, handover, training, and submission notes.
