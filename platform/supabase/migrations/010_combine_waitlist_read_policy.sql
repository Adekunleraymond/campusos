drop policy if exists "Users can view their own waitlist entries" on public.feature_waitlist;
drop policy if exists "CampusOS admins can read all feature waitlist entries" on public.feature_waitlist;
create policy "Users and admins can view permitted waitlist entries"
on public.feature_waitlist for select to authenticated
using (
  (select auth.uid()) = user_id
  or exists (
    select 1 from public.campusos_admins a
    where a.user_id = (select auth.uid())
  )
);
