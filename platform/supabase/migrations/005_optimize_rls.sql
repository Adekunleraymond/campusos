-- Evaluate auth.uid() once per statement instead of once per row.
drop policy if exists "Users can read their own profile" on public.profiles;
drop policy if exists "Users can create their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can read their own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users can create their own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users can update their own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "Users can join a feature waitlist" on public.feature_waitlist;
drop policy if exists "Users can view their own waitlist entries" on public.feature_waitlist;
create policy "Users can join a feature waitlist" on public.feature_waitlist for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can view their own waitlist entries" on public.feature_waitlist for select to authenticated using ((select auth.uid()) = user_id);
create index if not exists feature_waitlist_user_id_idx on public.feature_waitlist(user_id);

drop policy if exists "Students read their own tasks" on public.student_tasks;
drop policy if exists "Students create their own tasks" on public.student_tasks;
drop policy if exists "Students update their own tasks" on public.student_tasks;
drop policy if exists "Students delete their own tasks" on public.student_tasks;
create policy "Students read their own tasks" on public.student_tasks for select to authenticated using ((select auth.uid()) = user_id);
create policy "Students create their own tasks" on public.student_tasks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Students update their own tasks" on public.student_tasks for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Students delete their own tasks" on public.student_tasks for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Students read their own timetable" on public.timetable_events;
drop policy if exists "Students create their own timetable events" on public.timetable_events;
drop policy if exists "Students update their own timetable events" on public.timetable_events;
drop policy if exists "Students delete their own timetable events" on public.timetable_events;
create policy "Students read their own timetable" on public.timetable_events for select to authenticated using ((select auth.uid()) = user_id);
create policy "Students create their own timetable events" on public.timetable_events for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Students update their own timetable events" on public.timetable_events for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Students delete their own timetable events" on public.timetable_events for delete to authenticated using ((select auth.uid()) = user_id);
