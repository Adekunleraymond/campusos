# CampusOS application foundation

This directory contains the Next.js application workspace, separate from the existing GitHub Pages marketing site.

## Current state
- Next.js + TypeScript application scaffold
- Supabase browser/server client helpers using a publishable key
- Email confirmation, sign-in and password recovery flows
- Student profile, department directory and feature waitlist schema
- Database trigger that creates a profile automatically when an Auth user is created
- Row Level Security policies and explicit Data API grants
- Seed records for all 30 CampusOS departments
- Private student task manager with priorities/completion and editable timetable entries in the dashboard
- Private Campus Learn notes with course codes, search, create/edit/delete and per-user row-level security
- Private study flashcards with course tags, question/answer practice, flip-through review and per-user row-level security
- Private Campus Finance income/expense tracker with categories, date filters and income/expense/net summaries
- Searchable 30-department directory with per-feature notification waitlists
- Protected admin area for feature status management and aggregate waitlist counts
- Thirteen versioned SQL migrations, including private study notes, profile-trigger permissions hardening, optimized RLS policies and restricted profile edit columns
- Initial PWA manifest and app icon for a future installable mobile experience

This is a foundation, not a production-ready student platform. Authentication screens and the student dashboard are implemented but must be tested in a deployed environment. Institutional verification, Junior safeguarding, most operational departments, payments, messaging, maps and automatic waitlist email delivery are not yet enabled. The protected admin status manager is built but requires an owner to provision an approved administrator.

## Local setup

The current CI workflow runs on Node.js 22 and reports dependency audit advisories before lint/build checks.
1. Install Node.js 22 or newer.
2. Run `npm install` inside this directory.
3. Configure the Supabase Auth Site URL and redirect allowlist to include the stable Vercel branch URL used by `NEXT_PUBLIC_APP_URL` (plus localhost for local development).
4. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable key.
5. Run `npm run dev`.

The database migrations are in `supabase/migrations` and have been applied to the connected CampusOS Supabase project. The student planner is implemented against the private task and timetable tables; end-to-end browser testing is still pending.

## Automated checks
The CI workflow reports dependency audit findings, runs ESLint, and performs a production build.
The repository runs the platform lint and production build in GitHub Actions on feature-branch pushes and pull requests targeting `main`.

## Hosting
The existing root site remains deployed on GitHub Pages. The dynamic application needs a server-capable host (for example, Vercel) and configured environment variables. GitHub Pages cannot run Next.js server routes or securely host backend secrets.

## Admin access
Admin membership is intentionally not self-service. After the first verified administrator has registered, an owner must grant access in the Supabase SQL Editor:

```sql
insert into public.campusos_admins (user_id)
select id from auth.users where email = 'YOUR_VERIFIED_ADMIN_EMAIL'
on conflict (user_id) do nothing;
```

The admin page is protected by the membership table and database row-level security. Ordinary users cannot grant themselves admin access.

## Edition availability
The Junior edition is represented in the product and database model, but account creation is deliberately blocked until guardian-consent, age-appropriate privacy, moderation and safety controls are implemented and reviewed.

## Security principles
- Student data is private by default.
- Row Level Security is required for every private table.
- Junior accounts require separate safeguarding and age-appropriate product review before activation.
- Location sharing must be explicit, revocable and limited to selected trusted contacts.
- Payments must use an appropriately licensed payment provider; CampusOS must not casually hold user funds.
- Do not collect real student documents until storage policies, access controls, retention and incident handling are implemented and reviewed.
- Never commit `.env.local`, database passwords, service-role/secret keys, payment secrets or AI API keys.
