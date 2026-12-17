drop policy if exists "Students update own opportunity tracking" on public.opportunity_tracking;
create policy "Students update own opportunity tracking"
  on public.opportunity_tracking for update to authenticated
  using ((select auth.uid()) = user_id and exists (
    select 1 from public.opportunities o where o.id = opportunity_id and o.status = 'published'
  ))
  with check ((select auth.uid()) = user_id and exists (
    select 1 from public.opportunities o where o.id = opportunity_id and o.status = 'published'
  ));