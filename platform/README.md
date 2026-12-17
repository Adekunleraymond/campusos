# CampusOS application foundation

This directory contains the first application workspace, separate from the existing GitHub Pages marketing site.

## Current state
- Next.js + TypeScript application scaffold
- Supabase browser/server client helpers
- Initial relational schema for student profiles, department status and feature waitlists
- Row Level Security policies for user-owned data
- Seed records for all 30 CampusOS departments

This is a foundation, not a production-ready student platform. Authentication screens, verified institutional onboarding, operational departments, admin workflows, payments, messaging and maps are not yet enabled.

## Local setup
1. Install Node.js 20 or newer.
2. Run npm install in this directory.
3. Create a Supabase project.
4. Copy .env.example to .env.local and fill in the Supabase project URL and publishable anon key.
5. Apply supabase/migrations/001_initial_schema.sql in the Supabase SQL Editor.
6. Run npm run dev.

Do not commit .env.local, service-role keys, database passwords, payment secrets or AI API keys. Use deployment environment variables for secrets.

## Hosting
The existing root site remains deployed on GitHub Pages. The dynamic application needs a server-capable host (for example, Vercel) and a configured Supabase project. GitHub Pages cannot run Next.js server routes or securely host backend secrets.

## Security principles
- Student data is private by default.
- Row Level Security is required for every private table.
- Junior accounts require separate safeguarding and age-appropriate product review before activation.
- Location sharing must be explicit, revocable and limited to selected trusted contacts.
- Payments must use an appropriately licensed payment provider; CampusOS must not casually hold user funds.
- Do not collect real student documents until storage policies, access controls, retention and incident handling are implemented and reviewed.
