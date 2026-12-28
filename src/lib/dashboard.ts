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
  const planned = expenses.filter(item => !item.month || item.month === month).map(item => ({ ...item, due: item.day ? Math.min(item.day, last) : null }));
  const linked = new Map<string, Transaction>();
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
    if (row.fixed_expense_id) {
      linked.set(row.fixed_expense_id, row);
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
    const match = (item.id ? linked.get(item.id) : undefined) ?? matches.get(matchKey(item))?.pop();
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
  const matchedRows = new Set(bills.map(bill => bill.match).filter(Boolean));
  const todaySpent = rows.reduce((sum, row) =>
    row.date === today && row.amount < 0 && !row.fixed_expense_id && !matchedRows.has(row) ? sum - row.amount : sum, 0);
  return { bills, day, remainingDays, reserved, daily, available, forecast, cutoff, currentSpend, previousSpend, todaySpent };
}

export type DashboardMetrics = ReturnType<typeof dashboardMetrics>;

// 오늘 쓴 변동비를 먼저 복원해야 기록할 때마다 하루 한도가 달라지지 않습니다.
export function dailyWallet({ available, remainingDays, todaySpent }: Pick<DashboardMetrics, "available" | "remainingDays" | "todaySpent">, limit: number | null) {
  const automatic = available === null ? null : Math.max(0, Math.floor((available + todaySpent) / remainingDays));
  const cap = automatic === null ? limit : limit === null ? automatic : Math.min(limit, automatic);
  return { automatic, cap, left: cap === null ? null : cap - todaySpent };
}
