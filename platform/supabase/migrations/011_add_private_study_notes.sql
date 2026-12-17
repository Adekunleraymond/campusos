create table if not exists public.study_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 140),
  course_code text check (course_code is null or char_length(course_code) <= 24),
  content text not null default '' check (char_length(content) <= 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists study_notes_user_updated_idx
  on public.study_notes(user_id, updated_at desc);

alter table public.study_notes enable row level security;

create policy "Students read their own study notes"
  on public.study_notes for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Students create their own study notes"
  on public.study_notes for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Students update their own study notes"
  on public.study_notes for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Students delete their own study notes"
  on public.study_notes for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.study_notes to authenticated;
