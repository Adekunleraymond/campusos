create table if not exists public.student_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  transaction_type text not null check (transaction_type in ('income','expense')),
  category text not null check (char_length(trim(category)) between 2 and 40),
  description text check (description is null or char_length(description) <= 180),
  amount numeric(14,2) not null check (amount > 0),
  currency char(3) not null default 'NGN',
  transaction_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists student_transactions_user_date_idx
  on public.student_transactions(user_id, transaction_date desc);

alter table public.student_transactions enable row level security;

create policy "Students read their own transactions"
  on public.student_transactions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Students create their own transactions"
  on public.student_transactions for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Students update their own transactions"
  on public.student_transactions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Students delete their own transactions"
  on public.student_transactions for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.student_transactions to authenticated;
