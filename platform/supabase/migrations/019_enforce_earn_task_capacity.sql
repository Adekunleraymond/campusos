create or replace function public.enforce_earn_task_capacity()
returns trigger language plpgsql security definer set search_path='' as $$
declare v_capacity integer; v_deadline timestamptz; v_status text; v_count integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.task_id::text,1));
 select capacity,deadline,status into v_capacity,v_deadline,v_status from public.earn_tasks where id=new.task_id;
 if v_status is distinct from 'published' then raise exception 'This task is not open for submissions'; end if;
 if v_deadline is not null and v_deadline<=now() then raise exception 'The submission deadline has passed'; end if;
 select count(*) into v_count from public.earn_submissions where task_id=new.task_id;
 if v_capacity is not null and v_count>=v_capacity then raise exception 'This task has reached its submission capacity'; end if;
 return new;
end $$;
create trigger earn_task_capacity_guard before insert on public.earn_submissions for each row execute function public.enforce_earn_task_capacity();
revoke all on function public.enforce_earn_task_capacity() from public,anon,authenticated;
