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

Open [http://localhost:3000](http://localhost:3000). The dashboard opens in Demo Mode with Al-Mizan sample data. Records and settings persist in this browser's local storage; resetting sample data is available under Academy Settings.

No account, database, or API key is required for the core demo.

## Working features

- Public landing page and responsive dashboard.
- Add, edit, and delete student inquiries with confirmation.
- Search and status filtering across inquiries.
- Follow-up tracking with due, overdue, and upcoming states.
- Trial class scheduling and trial status tracking.
- Academy profile, courses, pricing, language, tone, trial duration, and time zone settings.
- Editable reply drafts for six common inquiry scenarios.
- Browser persistence for leads and settings.
- Mobile navigation and responsive layouts.

## AI replies and template fallback

Copy `.env.example` to `.env.local`, add `OPENAI_API_KEY`, and optionally set `OPENAI_MODEL` (defaults to `gpt-4o-mini`). Restart the dev server. The API key stays server-side.

Without a key, or if the AI provider fails, the assistant produces clearly labeled **Template Mode** drafts. Every response is editable; the app never sends messages automatically.

## Data and integrations

- **Local storage:** the running demo stores leads and settings in the browser. This is demo-only and provides no authentication, backup, or tenant isolation.
- **OpenAI:** optional server-side AI drafting through `src/app/api/reply/route.ts`.
- **Supabase:** `supabase/migrations` contains a tenant-aware schema with owner-scoped RLS policies. The running app does **not** connect to Supabase yet; it is prepared for a future authenticated data adapter.

## Quality checks

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

These checks passed on December 2, 2026. The production build completed successfully with Next.js 15.5.29.

## Architecture

- `src/app/page.tsx`: responsive landing page and local browser demo workspace.
- `src/app/api/reply/route.ts`: Zod-validated server route; optional OpenAI integration and deterministic template fallback.
- `supabase/migrations`: tenant-aware schema and owner-scoped RLS policies, ready for a Supabase integration.

See [DEPLOYMENT.md](DEPLOYMENT.md), [HACKATHON_SUBMISSION.md](HACKATHON_SUBMISSION.md), and [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for setup and submission notes.
