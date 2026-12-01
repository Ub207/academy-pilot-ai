# Deployment

## Live demo

https://academy-pilot-ai.vercel.app

The production demo is deployed on Vercel's free plan from the `main` branch. It requires no Supabase, OpenAI, or other environment variables.

## Local

```powershell
npm.cmd install
npm.cmd run dev
```

Visit http://localhost:3000. Node.js 20 or newer is recommended.

## Production build check

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npm.cmd run start
```

The production build was verified on December 2, 2026 with Next.js 15.5.29. The `/` page is statically prerendered and `/api/reply` is a server-side route.

## Vercel

The repository is already connected to the `academy-pilot-ai` Vercel project with the **Next.js** framework preset, repository root `.`, and production branch `main`. To reproduce the setup:

1. Push this repository to GitHub: https://github.com/Ub207/academy-pilot-ai
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected framework preset as **Next.js**.
4. Use the default build command (`npm run build`), install command (`npm install`), and output settings.
5. No environment variables are required for the demo.
6. Deploy, then smoke-test `/`, the Student Leads workflow, and the AI Reply Assistant.

Optional AI configuration can be added later in **Project → Settings → Environment Variables**:

| Variable | Required | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | Optional | Enables server-side AI reply drafting. Keep it server-only. |
| `OPENAI_MODEL` | Optional | AI model name, default `gpt-4o-mini`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Not used yet | Reserved for a future Supabase client. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Not used yet | Reserved for a future Supabase client. |
| `SUPABASE_SERVICE_ROLE_KEY` | Not used yet | Reserved; keep private if later used server-side. |

Do not add a `NEXT_PUBLIC_` prefix to `OPENAI_API_KEY`. Without credentials, the app runs correctly in Template Mode.

## Post-deployment smoke test

- Landing page loads and **Open demo** opens the dashboard.
- Add, edit, search, and delete an inquiry.
- Generate a reply and confirm the UI labels it **Template Mode** when no AI key is configured.
- Reload the page and confirm the test record persists in the same browser.
- Open Follow-ups, Trial Classes, and Academy Settings.
- Resize to a mobile viewport and confirm the mobile navigation works.

## Supabase readiness

The SQL migration under `supabase/migrations` creates tenant-owned academy, lead, and trial tables with RLS policies. Configure Supabase Auth, apply the migration, and implement the authenticated repository/data adapter before using Supabase for live customer data.

The current app does not connect to Supabase; local browser storage is demo-only and does not provide authentication, backup, or tenant isolation. Do not describe the migration by itself as completed production security.
