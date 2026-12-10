> Current public release is the browser-local demo at https://academy-pilot-ai.vercel.app. Supabase schema exists, but connected authentication and persistence have not been verified or deployed. Submission has not been confirmed.

# Ship Anything Hackathon — AcademyPilot AI

Repository: [github.com/Ub207/academy-pilot-ai](https://github.com/Ub207/academy-pilot-ai)  
Live demo: [academy-pilot-ai.vercel.app](https://academy-pilot-ai.vercel.app)

## Problem

Independent tutors and online academies often handle new student inquiries across scattered messages and spreadsheets. Follow-up dates, trial classes, and reply context are easy to lose.

## Solution

AcademyPilot AI brings inquiry records, next steps, trial scheduling, enrollment status, and personalized reply drafting into one focused workspace. It supports the human running the academy; it does not claim to generate customers automatically.

## Audience

Online academies, Quran academies, independent tutors, and education businesses. Al-Mizan Academy is the first internal pilot configuration.

## Technology

Next.js App Router, React, TypeScript, Tailwind CSS, Lucide and Zod. The public release uses browser-local Demo Mode and template replies. Supabase schema migrations are applied, but connected authentication, persistence and isolation are not verified or deployed.

## Working features

- Public product landing page and responsive dashboard.
- Local demo with persisted sample records and academy settings.
- Inquiry create, edit, delete with confirmation, search, and status filter.
- Stored-record metrics, due and overdue follow-ups, trial scheduling and status, enrollment conversion status.
- Editable reply drafts for six common scenarios; Template Mode works without credentials and is not mislabeled as AI.
- Optional server-side AI drafting with validated inputs; no automatic message sending.
- Academy profile, courses, price details, language, tone, trial duration, and time zone settings.
- Connected Mode is under development and is not part of the verified public demo.
- Mobile navigation and responsive layouts.

## How to run the demo

Open the live demo at https://academy-pilot-ai.vercel.app and choose **Open demo**. No credentials are required. Leads and settings are stored in the browser.

For local development:

```powershell
npm.cmd install
npm.cmd run dev
```

Open http://localhost:3000 and choose **Open demo**.

## Verification

- TypeScript, ESLint, and production build pass.
- Production server smoke test passes for `/` and `/api/reply`.
- Headless browser workflow test passes across landing, dashboard, inquiry CRUD, search/filter, follow-up, trial, settings, persistence, and mobile navigation.
- The live Vercel deployment passed 13/13 browser checks, returned HTTP 200 for `/`, and returned Template Mode from `/api/reply`.
- The integration branch passed TypeScript, ESLint, production build, and 12/12 local browser checks covering demo CRUD, persistence, template drafts, auth pages, signed-out Connected Mode redirect, mobile overflow, and console errors.
- Authenticated database persistence and cross-account isolation have not yet been verified.

## Innovation and business model

The product focuses on the operational gap between an inquiry and a class: useful reply context, clear follow-up timing, trial coordination, and conversion tracking in a simple workflow tuned to small education providers. A future business model could offer a free single-academy tier and paid plans for higher usage, multiple staff seats, and integrations. Billing is not implemented.

## Limitations

The live demo uses local browser storage and has no accounts, backup, or tenant isolation. Authentication and Supabase persistence are implemented on the integration branch but the remote migration has not been applied, deployed, or independently security-tested yet. Cross-account isolation must be verified after the migration. Email/WhatsApp integrations, billing, and automated message sending are not implemented. AI mode requires a valid provider key and available model; when AI is enabled, drafting requires a signed-in Connected Mode user. The live demo is deployed on Vercel's free plan.
