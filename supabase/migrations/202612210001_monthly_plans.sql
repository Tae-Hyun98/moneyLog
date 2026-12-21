begin;

create table public.monthly_plans (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  revision uuid not null,
  gross bigint not null check (gross between 0 and 999999999999),
  exempt bigint not null check (exempt between 0 and gross),
  income_tax bigint check (income_tax between 0 and gross),
  local_tax bigint check (local_tax between 0 and gross),
  other bigint not null check (other between 0 and gross),
  expenses jsonb not null check (jsonb_typeof(expenses) = 'array' and jsonb_array_length(expenses) <= 100)
);

alter table public.monthly_plans enable row level security;
revoke all on public.monthly_plans from public, anon, authenticated;
grant select, insert, update on public.monthly_plans to authenticated;
create policy "Own monthly plan" on public.monthly_plans for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

commit;
