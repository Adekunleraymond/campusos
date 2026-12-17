create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 5 and 140),
  organization text not null check (char_length(trim(organization)) between 2 and 120),
  opportunity_type text not null check (opportunity_type in ('scholarship','grant','internship','competition','fellowship','job','volunteer','other')),
  summary text not null check (char_length(trim(summary)) between 20 and 280),
  description text not null default '',
  eligibility text not null default '',
  location text not null default 'Remote',
  deadline date,
  source_url text not null check (source_url ~ '^https://'),
  application_url text check (application_url is null or application_url ~ '^https://'),
  status text not null default 'draft' check (status in ('draft','published','closed')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists opportunities_status_deadline_idx on public.opportunities(status, deadline);
create table if not exists public.opportunity_tracking (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  tracking_status text not null default 'saved' check (tracking_status in ('saved','preparing','applied','shortlisted','rejected','awarded')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, opportunity_id)
);
create index if not exists opportunity_tracking_user_updated_idx on public.opportunity_tracking(user_id, updated_at desc);
alter table public.opportunities enable row level security;
alter table public.opportunity_tracking enable row level security;
create policy "Authenticated users read published opportunities" on public.opportunities for select to authenticated using (status = 'published' or exists (select 1 from public.campusos_admins a where a.user_id = (select auth.uid())));
create policy "Admins create opportunities" on public.opportunities for insert to authenticated with check (exists (select 1 from public.campusos_admins a where a.user_id = (select auth.uid())) and created_by = (select auth.uid()));
create policy "Admins update opportunities" on public.opportunities for update to authenticated using (exists (select 1 from public.campusos_admins a where a.user_id = (select auth.uid()))) with check (exists (select 1 from public.campusos_admins a where a.user_id = (select auth.uid())));
create policy "Admins delete opportunities" on public.opportunities for delete to authenticated using (exists (select 1 from public.campusos_admins a where a.user_id = (select auth.uid())));
create policy "Students read own opportunity tracking" on public.opportunity_tracking for select to authenticated using ((select auth.uid()) = user_id);
create policy "Students create own opportunity tracking" on public.opportunity_tracking for insert to authenticated with check ((select auth.uid()) = user_id and exists (select 1 from public.opportunities o where o.id = opportunity_id and o.status = 'published'));
create policy "Students update own opportunity tracking" on public.opportunity_tracking for update to authenticated using ((select auth.uid()) = user_id and exists (select 1 from public.opportunities o where o.id = opportunity_id and o.status = 'published')) with check ((select auth.uid()) = user_id);
create policy "Students delete own opportunity tracking" on public.opportunity_tracking for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.opportunities to authenticated;
grant select, insert, update, delete on public.opportunity_tracking to authenticated;
