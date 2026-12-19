begin;

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null check (date between date '0001-01-01' and date '9999-12-31'),
  title text not null check (char_length(btrim(title)) between 1 and 100),
  amount bigint not null check (amount <> 0 and amount between -999999999999 and 999999999999),
  category text not null check (category in ('식비','교통','주거','쇼핑','급여','부수입','기타')),
  memo text not null default '' check (char_length(memo) <= 500),
  created_at timestamptz not null default now()
);

create index transactions_owner_date_idx on public.transactions
  (user_id, date desc, created_at desc, id desc);

alter table public.transactions enable row level security;
revoke all on public.transactions from public, anon, authenticated;
grant select, delete on public.transactions to authenticated;
grant insert (date, title, amount, category, memo),
      update (date, title, amount, category, memo)
  on public.transactions to authenticated;

create policy "Read own transactions" on public.transactions for select
  to authenticated using (user_id = (select auth.uid()));
create policy "Insert own transactions" on public.transactions for insert
  to authenticated with check (user_id = (select auth.uid()));
create policy "Edit own transactions" on public.transactions for update
  to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "Delete own transactions" on public.transactions for delete
  to authenticated using (user_id = (select auth.uid()));

commit;
