drop policy "Students submit own earn work" on public.earn_submissions;
create policy "Students submit own earn work" on public.earn_submissions for insert to authenticated with check(user_id=(select auth.uid()) and status='pending' and reward_amount is null and reviewed_by is null and reviewed_at is null and exists(select 1 from public.earn_tasks t where t.id=task_id and t.status='published' and (t.deadline is null or t.deadline>now())));
create or replace function public.earn_request_withdrawal(p_amount numeric) returns uuid language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid(); v_available numeric(12,2); v_id uuid:=gen_random_uuid(); v_ref text:='CAMPUSOS-'||upper(replace(gen_random_uuid()::text,'-',''));
begin
 if v_user is null then raise exception 'Authentication required'; end if;
 if p_amount is null or p_amount<=0 or round(p_amount,2)<>p_amount then raise exception 'Enter a valid withdrawal amount'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,0));
 select coalesce(sum(case when entry_type='credit' then amount else -amount end),0) into v_available from public.earn_wallet_ledger where user_id=v_user;
 if p_amount>v_available then raise exception 'Insufficient available balance'; end if;
 insert into public.earn_withdrawals(id,user_id,amount,fee,status,transaction_reference) values(v_id,v_user,p_amount,0,'requested',v_ref);
 insert into public.earn_wallet_ledger(user_id,entry_type,amount,reference_type,reference_id,idempotency_key,description) values(v_user,'debit',p_amount,'withdrawal_reserve',v_id,'withdrawal-reserve:'||v_id::text,'Withdrawal requested');
 return v_id;
end $$;
