create table public.student_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 140),
  notes text check (notes is null or char_length(notes) <= 1000),
  due_at timestamptz,
  priority text not null default 'normal' check (priority in ('low','normal','high')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index student_tasks_user_due_idx on public.student_tasks(user_id,due_at);
alter table public.student_tasks enable row level security;
create policy "Students read their own tasks" on public.student_tasks for select to authenticated using (auth.uid()=user_id);
create policy "Students create their own tasks" on public.student_tasks for insert to authenticated with check (auth.uid()=user_id);
create policy "Students update their own tasks" on public.student_tasks for update to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "Students delete their own tasks" on public.student_tasks for delete to authenticated using (auth.uid()=user_id);
grant select, insert, update, delete on public.student_tasks to authenticated;

create table public.timetable_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 120),
  course_code text check (course_code is null or char_length(course_code) <= 24),
  location text check (location is null or char_length(location) <= 120),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint timetable_valid_range check (ends_at > starts_at)
);
create index timetable_events_user_start_idx on public.timetable_events(user_id,starts_at);
alter table public.timetable_events enable row level security;
create policy "Students read their own timetable" on public.timetable_events for select to authenticated using (auth.uid()=user_id);
create policy "Students create their own timetable events" on public.timetable_events for insert to authenticated with check (auth.uid()=user_id);
create policy "Students update their own timetable events" on public.timetable_events for update to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "Students delete their own timetable events" on public.timetable_events for delete to authenticated using (auth.uid()=user_id);
grant select, insert, update, delete on public.timetable_events to authenticated;
