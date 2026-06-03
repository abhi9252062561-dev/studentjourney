# Ishvi Growth Journey

Mobile-first Progressive Web App for AI-powered developmental intelligence for Ishvi and her
parents.

This MVP is intentionally focused on:

- Parent authentication with Supabase Auth
- Weekly Parent Reflection (PLA) cards
- Academic and growth evidence uploads
- Emotional, memory-oriented timeline
- AI monthly developmental summaries through OpenAI
- PWA installability for home screen use

It is not a school ERP, marks tracker, psychometric tool, or career prediction platform.

## Tech stack

- Next.js 14 + TypeScript
- TailwindCSS
- Framer Motion
- Supabase Auth, PostgreSQL, and Storage
- OpenAI API
- Vercel-ready PWA

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Add Supabase and OpenAI credentials to `.env.local`.

## Supabase setup

Run `supabase/schema.sql` in the Supabase SQL editor. It creates:

- `students`
- `pla_questions`
- `parent_responses`
- `uploaded_evidence`
- `ai_insights`
- `evidence` Storage bucket
- RLS policies for authenticated parents
- Initial PLA question seed data

Enable Google OAuth and email OTP/magic links in Supabase Auth.

## AI guardrails

The monthly insight endpoint only generates:

- developmental observations
- recurring interests
- emotional patterns
- attention trends
- confidence signals
- exposure suggestions

It explicitly avoids psychological diagnoses, IQ claims, and career predictions.
