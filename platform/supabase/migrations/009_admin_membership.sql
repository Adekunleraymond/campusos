create table public.campusos_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.campusos_admins enable row level security;
create policy "Admins can view their own membership"
  on public.campusos_admins for select to authenticated
  using ((select auth.uid()) = user_id);
grant select on public.campusos_admins to authenticated;

create policy "CampusOS admins can update department statuses"
  on public.departments for update to authenticated
  using (exists (
    select 1 from public.campusos_admins a
    where a.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.campusos_admins a
    where a.user_id = (select auth.uid())
  ));
grant update on public.departments to authenticated;

create policy "CampusOS admins can read all feature waitlist entries"
  on public.feature_waitlist for select to authenticated
  using (exists (
    select 1 from public.campusos_admins a
    where a.user_id = (select auth.uid())
  ));
