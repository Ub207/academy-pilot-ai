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

Next.js App Router, React, TypeScript, Tailwind CSS, Lucide, Zod, optional server-side OpenAI integration, and a Supabase-ready Postgres schema with owner-scoped RLS policies.

## Working features

- Public product landing page and responsive dashboard.
- Local demo with persisted sample records and academy settings.
- Inquiry create, edit, delete with confirmation, search, and status filter.
- Stored-record metrics, due and overdue follow-ups, trial scheduling and status, enrollment conversion status.
- Editable reply drafts for six common scenarios; Template Mode works without credentials and is not mislabeled as AI.
- Optional server-side AI drafting with validated inputs; no automatic message sending.
- Academy profile, courses, price details, language, tone, trial duration, and time zone settings.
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

## Innovation and business model

The product focuses on the operational gap between an inquiry and a class: useful reply context, clear follow-up timing, trial coordination, and conversion tracking in a simple workflow tuned to small education providers. A future business model could offer a free single-academy tier and paid plans for higher usage, multiple staff seats, and integrations. Billing is not implemented.

## Limitations

Local browser storage is for demos only. Authentication, live Supabase persistence, tenant isolation in the running application, email/WhatsApp integrations, billing, and automated message sending are not implemented. Supabase migration policies are prepared but not applied or independently security-tested. AI mode requires a valid provider key and available model. The live demo is deployed on Vercel's free plan.
