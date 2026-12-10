# AcademyPilot AI — Release Checkpoint

Last updated: 2026-12-07 (local time)
Branch: `feature/supabase-integration`
Supabase project: `academy-pilot-ai` (`mjvnjevcpwgnwnbgoudz`)

## Current status

- Remote changes are on **HOLD** at the user's request.
- No Auth configuration has been pushed.
- No migration has been applied during this session.
- Five of six migrations are applied remotely; only `202612070001_atomic_academy_bootstrap.sql` is pending.
- Custom SMTP is currently disabled. The user will configure SMTP manually.
- Domain: https://academy-pilot-ai.vercel.app
- Local app: http://localhost:3000

## Completed in this session

- Reviewed `public.bootstrap_academy_workspace` and fixed the SQL ambiguity.
- Verified remote constraints with read-only SQL:
  - `academies_owner_id_key` = UNIQUE (owner_id)
  - `academy_memberships_pkey` = PRIMARY KEY (academy_id, user_id)
- Changed both inserts to use verified constraint names:
  - `ON CONFLICT ON CONSTRAINT academies_owner_id_key DO NOTHING`
  - `ON CONFLICT ON CONSTRAINT academy_memberships_pkey DO NOTHING`
- Kept the app-compatible signature `bootstrap_academy_workspace(requested_user uuid default auth.uid())`.
- Kept SECURITY DEFINER, `search_path = ''`, schema-qualified references, null/other-user rejection, advisory transaction lock, and authenticated-only EXECUTE grant.
- Created version-controlled templates:
  - `supabase/templates/confirmation.html`
  - `supabase/templates/recovery.html`
- Added template declarations to `supabase/config.jsonc` (not pushed).
- Created Auth backup directory: `backups/auth-20261207-151435/`
  - `auth-config-nonsecret.json` (Site URL, redirect list, subjects, non-secret settings)
  - reconstructed default rollback HTML files (clearly labelled; hosted template HTML could not be read through the CLI without the Management API token)
  - `config.jsonc.before-pull`
- Added `backups/` to `.gitignore`.
- Read-only database inspection:
  - All public tables have RLS enabled: `academies`, `academy_memberships`, `follow_up_events`, `leads`, `profiles`, `trials`.
  - RLS policies are present for select/insert/update/delete as applicable.
  - `anon` has no table privileges; `authenticated` has the expected grants.
  - `follow_up_events` has `authenticated=ar` only (select/insert), which matches its policies.
- Migration dry run confirmed only `202612070001` is pending.

## Checks passed

- `npm.cmd run typecheck` — passed.
- `npm.cmd run lint` — passed.
- `npm.cmd run build` — passed with Next.js 15.5.29.
- `npx supabase@latest db push --dry-run --remote` — showed only `202612070001`.
- `npx supabase@latest config validate` — passed.

## Tests not run / blocked

- Real signup, confirmation, sign-in, recovery, password update, logout/session persistence — not run (needs the user to operate the Gmail inbox and credentials).
- Runtime cross-tenant isolation — not run (needs authenticated sessions).
- Migration execution — not run (HOLD).
- Auth template activation — not run (HOLD; SMTP will be configured manually).

## Remaining blockers

1. Explicit approval to apply migration `202612070001`.
2. Manual SMTP configuration by the user.
3. Manual Auth template configuration in the Supabase dashboard after SMTP is configured, because Auth config push is on hold.
4. Real authentication tests with the two authorized Gmail accounts.

## Exact next commands (only after approval)

Apply the pending migration:

```powershell
npx supabase@latest db push --remote
```

Verify all six migrations appear in Local and Remote:

```powershell
npx supabase@latest migration list --remote
```

Do **not** run `supabase config push` while Auth changes are on hold.

## Rollback notes

- Migration rollback: restore the previous `bootstrap_academy_workspace` function body from Git history and re-apply it. No tables or data are dropped by this migration.
- Auth rollback: restore the subject/site-url values recorded in `backups/auth-20261207-151435/auth-config-nonsecret.json`. The reconstructed default HTML files are a best-effort rollback, not a byte-identical backup.
- Never use `db reset`, destructive SQL, or migration-history repair.

## Security notes

- No API keys, access tokens, database passwords, recovery links, or SMTP credentials are stored in this file.
- `.env*` files and `backups/` are excluded from Git.
- Do not expose a `service_role` key in browser or `NEXT_PUBLIC_` variables.
