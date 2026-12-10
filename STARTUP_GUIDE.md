# Starting AcademyPilot AI on Windows

Open PowerShell in `D:\ai-academey-growth-assistant` and run `npm.cmd run dev`. Open http://localhost:3000. Stop the server with Ctrl+C in the same window.

Development uses `.next-dev`; production builds use `.next`. Run `npm.cmd run lint`, `npm.cmd run typecheck`, then `npm.cmd run build` for validation. After a successful production build, run `npm.cmd run start` in a separate terminal, choosing a free port if the development server is running.

After an interrupted development build, stop only this project's development server with Ctrl+C. From the project directory, check the path with `Resolve-Path .next-dev`, then run `Remove-Item -LiteralPath .\.next-dev -Recurse -Force` and `npm.cmd run dev`. This removes generated development files only; never remove `.env.local`, `src`, `supabase`, or `node_modules` for cache recovery.

If dependency files are missing, stop the project's server and run `npm.cmd ci --no-audit --no-fund` to restore dependencies from the lockfile. This replaces `node_modules` and requires registry access. Do not run two development servers using the same output directory.
