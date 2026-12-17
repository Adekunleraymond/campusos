create table if not exists public.study_flashcards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_code text check (course_code is null or char_length(course_code) <= 24),
  question text not null check (char_length(trim(question)) between 2 and 500),
  answer text not null check (char_length(trim(answer)) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists study_flashcards_user_updated_idx
  on public.study_flashcards(user_id, updated_at desc);

alter table public.study_flashcards enable row level security;

create policy "Students read their own flashcards"
  on public.study_flashcards for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Students create their own flashcards"
  on public.study_flashcards for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Students update their own flashcards"
  on public.study_flashcards for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Students delete their own flashcards"
  on public.study_flashcards for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.study_flashcards to authenticated;
