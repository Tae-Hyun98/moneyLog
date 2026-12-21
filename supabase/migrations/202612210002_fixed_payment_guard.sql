-- 동시 요청도 사용자별로 같은 달의 동일 고정비를 한 번만 등록한다.
create unique index transactions_fixed_payment_once
  on public.transactions (user_id, date_trunc('month', date::timestamp), btrim(title), memo)
  where amount < 0 and memo like '고정비 결제 · 예정 %';
