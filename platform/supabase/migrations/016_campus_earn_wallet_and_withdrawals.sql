create table public.earn_tasks (id uuid primary key default gen_random_uuid(),title text not null check(char_length(trim(title)) between 4 and 140),description text not null check(char_length(trim(description)) between 10 and 8000),category text not null default 'microtask' check(category in('microtask','research','design','writing','campus','testing','other')),reward_amount numeric(12,2) not null check(reward_amount>0),deadline timestamptz,capacity integer check(capacity is null or capacity>0),status text not null default 'draft' check(status in('draft','published','closed')),created_by uuid references auth.users(id) on delete set null,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create index earn_tasks_status_deadline_idx on public.earn_tasks(status,deadline);
create table public.earn_submissions(id uuid primary key default gen_random_uuid(),task_id uuid not null references public.earn_tasks(id) on delete restrict,user_id uuid not null references auth.users(id) on delete cascade,submission_text text not null check(char_length(trim(submission_text)) between 5 and 8000),proof_url text check(proof_url is null or proof_url~'^https?://'),status text not null default 'pending' check(status in('pending','approved','rejected')),reward_amount numeric(12,2),reviewed_by uuid references auth.users(id) on delete set null,reviewed_at timestamptz,review_note text,created_at timestamptz not null default now(),unique(task_id,user_id),check(status<>'approved' or (reward_amount is not null and reward_amount>0)));
create index earn_submissions_user_created_idx on public.earn_submissions(user_id,created_at desc);
create index earn_submissions_status_idx on public.earn_submissions(status,created_at);
create table public.earn_wallet_ledger(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,entry_type text not null check(entry_type in('credit','debit')),amount numeric(12,2) not null check(amount>0),currency text not null default 'NGN' check(currency='NGN'),reference_type text not null check(reference_type in('submission_reward','withdrawal_reserve','withdrawal_release','admin_adjustment')),reference_id uuid not null,idempotency_key text not null unique,description text not null,created_at timestamptz not null default now());
create index earn_wallet_user_created_idx on public.earn_wallet_ledger(user_id,created_at desc);
create table public.earn_withdrawals(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,amount numeric(12,2) not null check(amount>0),fee numeric(12,2) not null default 0 check(fee>=0),net_amount numeric(12,2) generated always as(amount-fee) stored,status text not null default 'requested' check(status in('requested','processing','paid','failed','cancelled')),transaction_reference text not null unique,admin_note text,processed_by uuid references auth.users(id) on delete set null,processed_at timestamptz,created_at timestamptz not null default now(),check(fee<=amount));
create index earn_withdrawals_user_created_idx on public.earn_withdrawals(user_id,created_at desc);
alter table public.earn_tasks enable row level security; alter table public.earn_submissions enable row level security; alter table public.earn_wallet_ledger enable row level security; alter table public.earn_withdrawals enable row level security;
create policy "Published earn tasks visible to authenticated students" on public.earn_tasks for select to authenticated using(status='published' or exists(select 1 from public.campusos_admins a where a.user_id=(select auth.uid())));
create policy "Admins manage earn tasks" on public.earn_tasks for all to authenticated using(exists(select 1 from public.campusos_admins a where a.user_id=(select auth.uid()))) with check(exists(select 1 from public.campusos_admins a where a.user_id=(select auth.uid())));
create policy "Students view own earn submissions" on public.earn_submissions for select to authenticated using(user_id=(select auth.uid()) or exists(select 1 from public.campusos_admins a where a.user_id=(select auth.uid())));
create policy "Students submit own earn work" on public.earn_submissions for insert to authenticated with check(user_id=(select auth.uid()) and status='pending' and reward_amount is null and reviewed_by is null and reviewed_at is null);
create policy "Admins review earn submissions" on public.earn_submissions for update to authenticated using(exists(select 1 from public.campusos_admins a where a.user_id=(select auth.uid()))) with check(exists(select 1 from public.campusos_admins a where a.user_id=(select auth.uid())));
create policy "Students view own wallet ledger" on public.earn_wallet_ledger for select to authenticated using(user_id=(select auth.uid()) or exists(select 1 from public.campusos_admins a where a.user_id=(select auth.uid())));
create policy "Students view own withdrawals" on public.earn_withdrawals for select to authenticated using(user_id=(select auth.uid()) or exists(select 1 from public.campusos_admins a where a.user_id=(select auth.uid())));
revoke insert,update,delete on public.earn_wallet_ledger from anon,authenticated; revoke insert,update,delete on public.earn_withdrawals from anon,authenticated; revoke update,delete on public.earn_submissions from anon,authenticated;
grant select on public.earn_tasks,public.earn_submissions,public.earn_wallet_ledger,public.earn_withdrawals to authenticated;
grant insert on public.earn_submissions to authenticated; grant insert,update,delete on public.earn_tasks to authenticated;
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
create or replace function public.earn_cancel_withdrawal(p_withdrawal_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid(); v_row public.earn_withdrawals%rowtype;
begin
 if v_user is null then raise exception 'Authentication required'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,0));
 select * into v_row from public.earn_withdrawals where id=p_withdrawal_id and user_id=v_user for update;
 if not found or v_row.status<>'requested' then raise exception 'Only requested withdrawals can be cancelled'; end if;
 update public.earn_withdrawals set status='cancelled' where id=v_row.id;
 insert into public.earn_wallet_ledger(user_id,entry_type,amount,reference_type,reference_id,idempotency_key,description) values(v_user,'credit',v_row.amount,'withdrawal_release',v_row.id,'withdrawal-release:'||v_row.id::text,'Cancelled withdrawal returned to available balance');
end $$;
create or replace function public.earn_review_submission(p_submission_id uuid,p_decision text,p_note text default null) returns void language plpgsql security definer set search_path='' as $$
declare v_admin uuid:=auth.uid(); v_row public.earn_submissions%rowtype; v_reward numeric(12,2);
begin
 if v_admin is null or not exists(select 1 from public.campusos_admins where user_id=v_admin) then raise exception 'Admin access required'; end if;
 select * into v_row from public.earn_submissions where id=p_submission_id for update;
 if not found or v_row.status<>'pending' then raise exception 'Submission is not pending review'; end if;
 if p_decision not in('approved','rejected') then raise exception 'Invalid review decision'; end if;
 select reward_amount into v_reward from public.earn_tasks where id=v_row.task_id;
 update public.earn_submissions set status=p_decision,reward_amount=case when p_decision='approved' then v_reward else null end,reviewed_by=v_admin,reviewed_at=now(),review_note=left(p_note,1000) where id=p_submission_id;
 if p_decision='approved' then insert into public.earn_wallet_ledger(user_id,entry_type,amount,reference_type,reference_id,idempotency_key,description) values(v_row.user_id,'credit',v_reward,'submission_reward',v_row.id,'submission-reward:'||v_row.id::text,'Approved task reward'); end if;
end $$;
create or replace function public.earn_admin_update_withdrawal(p_withdrawal_id uuid,p_status text,p_note text default null) returns void language plpgsql security definer set search_path='' as $$
declare v_admin uuid:=auth.uid(); v_row public.earn_withdrawals%rowtype;
begin
 if v_admin is null or not exists(select 1 from public.campusos_admins where user_id=v_admin) then raise exception 'Admin access required'; end if;
 if p_status not in('processing','paid','failed') then raise exception 'Invalid withdrawal status'; end if;
 select * into v_row from public.earn_withdrawals where id=p_withdrawal_id for update;
 if not found or v_row.status not in('requested','processing') then raise exception 'Withdrawal cannot be updated'; end if;
 if p_status='paid' and v_row.status<>'processing' then raise exception 'Mark as processing before confirming payment'; end if;
 update public.earn_withdrawals set status=p_status,admin_note=left(p_note,1000),processed_by=v_admin,processed_at=case when p_status in('paid','failed') then now() else processed_at end where id=v_row.id;
 if p_status='failed' then insert into public.earn_wallet_ledger(user_id,entry_type,amount,reference_type,reference_id,idempotency_key,description) values(v_row.user_id,'credit',v_row.amount,'withdrawal_release',v_row.id,'withdrawal-release:'||v_row.id::text,'Failed withdrawal returned to available balance'); end if;
end $$;
revoke all on function public.earn_request_withdrawal(numeric) from public,anon; revoke all on function public.earn_cancel_withdrawal(uuid) from public,anon; revoke all on function public.earn_review_submission(uuid,text,text) from public,anon; revoke all on function public.earn_admin_update_withdrawal(uuid,text,text) from public,anon;
grant execute on function public.earn_request_withdrawal(numeric) to authenticated; grant execute on function public.earn_cancel_withdrawal(uuid) to authenticated; grant execute on function public.earn_review_submission(uuid,text,text) to authenticated; grant execute on function public.earn_admin_update_withdrawal(uuid,text,text) to authenticated;
