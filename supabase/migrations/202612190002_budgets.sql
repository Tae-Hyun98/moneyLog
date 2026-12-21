begin;

create table public.budgets (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  period text not null check (
    period = 'default' or
    (period ~ '^[0-9]{4}-(0[1-9]|1[0-2])$' and left(period, 4) <> '0000')
  ),
  amount bigint not null check (amount between 1 and 9007199254740991),
  primary key (user_id, period)
);

alter table public.budgets enable row level security;
revoke all on public.budgets from public, anon, authenticated;
grant select, delete, insert, update on public.budgets to authenticated;

create policy "Manage own budgets" on public.budgets
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;
