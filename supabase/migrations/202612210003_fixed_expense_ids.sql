begin;
set local lock_timeout = '5s';
lock table public.monthly_plans, public.transactions in share row exclusive mode;

alter table public.transactions add column fixed_expense_id uuid,
  add constraint fixed_payment_is_expense check (fixed_expense_id is null or amount < 0);
grant insert (fixed_expense_id) on public.transactions to authenticated;

-- Preserve array order and invalidate stale editors that do not know about IDs.
update public.monthly_plans p
set revision = gen_random_uuid(), expenses = (
  select jsonb_agg(e || jsonb_build_object('id', coalesce((e->>'id')::uuid, gen_random_uuid())) order by n)
  from jsonb_array_elements(p.expenses) with ordinality as x(e,n)
)
where jsonb_array_length(p.expenses) > 0;

-- Only replace a complete generated marker belonging to the same owner and title.
with plans as (
  select user_id, btrim(e->>'title') as title, (e->>'id')::uuid as expense_id,
    '고정비 결제 · 예정 ' || (-(e->>'amount')::bigint)::text || '원 · ' ||
    coalesce((e->>'day') || '일', '일자 미정') || ' · ' ||
    row_number() over (
      partition by user_id, btrim(e->>'title'), e->>'amount', e->>'day' order by n
    ) || '번' as marker
  from public.monthly_plans
  cross join lateral jsonb_array_elements(expenses) with ordinality as x(e,n)
)
update public.transactions t set fixed_expense_id = p.expense_id, memo = ''
from plans p
where t.user_id = p.user_id and t.amount < 0 and btrim(t.title) = p.title and t.memo = p.marker;

create unique index transactions_fixed_expense_month
  on public.transactions (user_id, date_trunc('month', date::timestamp), fixed_expense_id)
  where fixed_expense_id is not null;
drop index if exists public.transactions_fixed_payment_once;

-- A payment can only be created for an item in the owner's plan.
-- Existing transactions retain their ID even if the plan item is later removed.
create policy "Link own fixed expenses" on public.transactions
  as restrictive for insert to authenticated with check (
    fixed_expense_id is null or exists (
      select 1 from public.monthly_plans p
      where p.user_id = (select auth.uid())
        and p.expenses @> jsonb_build_array(jsonb_build_object('id', fixed_expense_id))
    )
  );
commit;
