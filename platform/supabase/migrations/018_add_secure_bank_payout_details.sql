alter table public.earn_withdrawals add column bank_name text not null default '',add column account_name text not null default '',add column account_number text not null default '';
alter table public.earn_withdrawals add constraint earn_withdrawals_bank_name_check check(char_length(trim(bank_name)) between 2 and 100),add constraint earn_withdrawals_account_name_check check(char_length(trim(account_name)) between 2 and 120),add constraint earn_withdrawals_account_number_check check(account_number ~ '^[0-9]{10}$');
drop function public.earn_request_withdrawal(numeric);
create or replace function public.earn_request_withdrawal(p_amount numeric,p_bank_name text,p_account_name text,p_account_number text) returns uuid language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid(); v_available numeric(12,2); v_id uuid:=gen_random_uuid(); v_ref text:='CAMPUSOS-'||upper(replace(gen_random_uuid()::text,'-',''));
begin
 if v_user is null then raise exception 'Authentication required'; end if;
 if p_amount is null or p_amount<=0 or round(p_amount,2)<>p_amount then raise exception 'Enter a valid withdrawal amount'; end if;
 if char_length(trim(p_bank_name)) not between 2 and 100 or char_length(trim(p_account_name)) not between 2 and 120 or p_account_number !~ '^[0-9]{10}$' then raise exception 'Enter a valid Nigerian bank name, account name and 10-digit account number'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,0));
 select coalesce(sum(case when entry_type='credit' then amount else -amount end),0) into v_available from public.earn_wallet_ledger where user_id=v_user;
 if p_amount>v_available then raise exception 'Insufficient available balance'; end if;
 insert into public.earn_withdrawals(id,user_id,amount,fee,status,transaction_reference,bank_name,account_name,account_number) values(v_id,v_user,p_amount,0,'requested',v_ref,trim(p_bank_name),trim(p_account_name),p_account_number);
 insert into public.earn_wallet_ledger(user_id,entry_type,amount,reference_type,reference_id,idempotency_key,description) values(v_user,'debit',p_amount,'withdrawal_reserve',v_id,'withdrawal-reserve:'||v_id::text,'Withdrawal requested');
 return v_id;
end $$;
revoke all on function public.earn_request_withdrawal(numeric,text,text,text) from public,anon;
grant execute on function public.earn_request_withdrawal(numeric,text,text,text) to authenticated;
