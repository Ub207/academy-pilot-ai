# Deployment

## Live demo

https://academy-pilot-ai.vercel.app

The production demo is deployed on Vercel's free plan from the `main` branch and requires no environment variables. The `feature/supabase-integration` branch adds optional Connected Mode but has not been merged or deployed. Verified on December 2, 2026: the live URL returned HTTP 200, the Vercel production deployment was Ready, and Vercel production had no environment variables configured.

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
5. No environment variables are required for Demo Mode.
6. Deploy, then smoke-test `/`, the Student Leads workflow, and the AI Reply Assistant.
7. For Connected Mode, add the Supabase variables below, apply the approved migrations, then smoke-test signup, sign-in, data persistence, sign-out, and password reset.

Optional AI configuration can be added later in **Project → Settings → Environment Variables**:

| Variable | Required | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | Optional | Enables server-side AI reply drafting for signed-in Connected Mode users. Keep it server-only. |
| `OPENAI_MODEL` | Optional | AI model name, default `gpt-4o-mini`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Supabase project URL for Connected Mode. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Optional | Public `sb_publishable_...` key for Connected Mode. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Legacy | Supported fallback for older Supabase projects. Use one public key only. |

Do not add a `NEXT_PUBLIC_` prefix to `OPENAI_API_KEY`. Do not add a service-role key to the browser or Vercel public variables. Without credentials, the app runs correctly in Demo Mode and Template Mode. When an OpenAI key is configured, AI drafting requires a signed-in Supabase user; otherwise the API returns a labeled template draft.

## Post-deployment smoke test

- Landing page loads and **Open demo** opens the dashboard.
- Add, edit, search, and delete an inquiry.
- Generate a reply and confirm the UI labels it **Template Mode** when no AI key is configured.
- Reload the page and confirm the test record persists in the same browser.
- Open Follow-ups, Trial Classes, and Academy Settings.
- Resize to a mobile viewport and confirm the mobile navigation works.
- If Connected Mode is enabled, confirm `/?mode=connected` redirects signed-out users to `/login`.
- If Connected Mode is enabled, create two fictional accounts and verify that the second account cannot see the first account's leads, trials, follow-up history, or settings.
- If Connected Mode is enabled, add a fictional inquiry, schedule a trial, log a follow-up, and verify each record in the Supabase Table Editor.

## Connected Mode deployment

The repository contains six ordered migrations, including the atomic inquiry save and atomic academy bootstrap. Remote migration status must be verified with the linked Supabase project before claiming Connected Mode is ready; do not apply them without explicit approval. PROGRESS.md records the outstanding hosted acceptance tests.

### Production release plan

1. Record the current production deployment ID, its build environment, and the current Auth Site URL and redirect allow-list. Keep credentials out of handover notes. Identify the reviewed source revision to release. Obtain production deployment and Auth configuration approval separately.
2. Require hosted preview evidence for both fictional academies. Test signup, confirmation, password recovery, login, refresh, logout and relogin. Create an inquiry, schedule its follow-up and trial, record enrollment, and verify persistence. Check tenant isolation through both accounts, and inspect demo storage after logout on the same device. Confirm mobile and desktop navigation. Hold release if an acceptance item fails.
3. For the approved build, configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the Vercel **Production** environment. Verify the project reference and key type without printing their values. Keep `OPENAI_API_KEY` absent for the template-only pilot. Keep database passwords and privileged keys out of browser variables and source.
4. After Auth configuration approval, add the exact approved production callback and point the Site URL at the approved HTTPS origin. Preserve existing redirect entries. Verify the actual confirmation and recovery emails return to that origin. Confirm the mail service can deliver to the owner's inbox at expected volume.
5. Run the repository checks on the release revision, deploy with the approved production variables, and confirm the production domain points to that deployment. Use fictional records for the production smoke test after obtaining permission for those writes. Verify the hosted RLS policies, anonymous restrictions, saved record, template mode and both email flows before inviting the owner.

### Rollback

If authentication fails, account boundaries fail, or inquiry writes lose data, stop onboarding and record the affected route, deployment ID and sanitized error. With rollback authorization, restore the previously recorded production deployment in Vercel. Verify the production domain and the prior demo workflow. The previous demo stores records in the browser, so pause connected data entry while it is active.

Keep hosted records and applied migrations intact. Review any production-only Auth or environment changes from the release log and obtain approval before restoring those settings. Verify the Site URL and allow-list after any change. Resume connected onboarding after a corrected preview passes the failed acceptance cases.
