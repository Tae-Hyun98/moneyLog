import type { Transaction } from "../types/transaction";
import type { FixedExpense } from "./monthly-plan";

export function dashboardMetrics(rows: Transaction[], expenses: FixedExpense[], today: string, budget: number | null) {
  const month = today.slice(0, 7);
  const day = Number(today.slice(-2));
  const end = new Date(month + "-01T00:00:00Z");
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  const last = end.getUTCDate();
  end.setUTCDate(0);
  const previous = end.toISOString().slice(0, 7);
  const cutoff = Math.min(day, end.getUTCDate());
  const remainingDays = last - day + 1;
  let currentSpend = 0;
  let previousSpend = 0;
  let elapsed = 0;
  let scheduled = 0;
  const occurrences = new Map<string, number>();
  const planned = expenses.map(item => {
    const base = `고정비 결제 · 예정 ${-item.amount}원 · ${item.day ? item.day + "일" : "일자 미정"}`;
    const key = item.title.trim() + ":" + base;
    const occurrence = (occurrences.get(key) ?? 0) + 1;
    occurrences.set(key, occurrence);
    const memo = base + " · " + occurrence + "번";
    return { ...item, memo, due: item.day ? Math.min(item.day, last) : null };
  });
  const linked = new Map<string, Transaction>();
  const paymentKey = (row: { title: string; memo: string }) => row.title.trim() + ":" + row.memo;
  const keys = new Set(planned.map(paymentKey));
  const matches = new Map<string, Transaction[]>();
  const matchKey = (row: FixedExpense) => row.amount + ":" + row.title.trim();
  for (const row of rows) {
    if (row.amount >= 0) continue;
    const period = row.date.slice(0, 7);
    if (Number(row.date.slice(-2)) <= cutoff) {
      if (period === previous) previousSpend -= row.amount;
      if (period === month) currentSpend -= row.amount;
    }
    if (period !== month) continue;
    if (row.date <= today) elapsed -= row.amount;
    else scheduled -= row.amount;
    const payment = paymentKey(row);
    if (keys.has(payment) && !linked.has(payment)) {
      linked.set(payment, row);
      continue;
    }
    const key = matchKey(row);
    const list = matches.get(key) ?? [];
    list.push(row);
    matches.set(key, list);
  }

  // 동일한 고정비가 여러 건이면 거래 하나를 한 번만 사용합니다.
  for (const list of matches.values()) list.sort((a, b) => b.date.localeCompare(a.date));
  let reserved = 0;
  let recordedFixed = 0;
  let futureVariable = scheduled;
  const bills = planned.sort((a, b) => (a.due ?? 32) - (b.due ?? 32)).map(item => {
    const match = linked.get(paymentKey(item)) ?? matches.get(matchKey(item))?.pop();
    if (!match) reserved -= item.amount;
    else if (match.date <= today) recordedFixed -= match.amount;
    else futureVariable += match.amount;
    return { ...item, match };
  });

  const available = budget === null ? null : budget - elapsed - scheduled - reserved;
  const daily = available === null ? null : Math.max(0, Math.floor(available / remainingDays));
  // 오늘까지의 변동비만 일할 추정합니다. 미래에 등록한 지출은 예상액의 하한입니다.
  const projection = Math.round((elapsed - recordedFixed) / day * (last - day));
  const forecast = elapsed + scheduled + reserved + Math.max(0, projection - futureVariable);
  if (![forecast, currentSpend, previousSpend, available ?? 0].every(Number.isSafeInteger)) {
    throw new Error("예상 금액이 표시 가능한 범위를 초과했습니다.");
  }
  bills.sort((a, b) => {
    const order = (bill: typeof a) => bill.match
      ? Number(bill.match.date.slice(-2)) + (bill.match.date <= today ? 32 : 0)
      : bill.due ?? 32;
    return order(a) - order(b);
  });
  return { bills, day, remainingDays, reserved, daily, available, forecast, cutoff, currentSpend, previousSpend };
}

export type DashboardMetrics = ReturnType<typeof dashboardMetrics>;
