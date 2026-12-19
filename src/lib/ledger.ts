import type { Transaction } from "../types/transaction";

export const categories = ["식비", "교통", "주거", "쇼핑", "급여", "부수입", "기타"];

export function validDate(date: string) {
  return /^(?!0000)\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
}

export function validEntry(value: unknown): value is Omit<Transaction, "id"> {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<Transaction>;
  return typeof row.date === "string" && validDate(row.date)
    && typeof row.title === "string" && !!row.title.trim() && row.title.length <= 100
    && typeof row.memo === "string" && row.memo.length <= 500
    && typeof row.category === "string" && categories.includes(row.category)
    && typeof row.amount === "number" && Number.isSafeInteger(row.amount)
    && row.amount !== 0 && Math.abs(row.amount) <= 999_999_999_999;
}

export function monthKey(iso: string, offset = 0) {
  const month = new Date(iso.slice(0, 7) + "-01T00:00:00Z");
  month.setUTCMonth(month.getUTCMonth() + offset);
  return month.toISOString().slice(0, 7);
}

export function summarize(rows: Transaction[], today: string) {
  const current = monthKey(today);
  const months = Array.from({ length: 6 }, (_, i) => {
    const key = monthKey(today, -i);
    return { key, month: Number(key.slice(-2)) + "월", amount: 0 };
  });
  const groups = new Map<string, number>();
  let income = 0;
  for (const row of rows) {
    const key = row.date.slice(0, 7);
    if (row.amount < 0) {
      const bucket = months.find(m => m.key === key);
      if (bucket) bucket.amount -= row.amount;
      if (key === current) groups.set(row.category, (groups.get(row.category) ?? 0) - row.amount);
    } else if (key === current) income += row.amount;
  }
  if (![income, ...months.map(m => m.amount)].every(Number.isSafeInteger)) {
    throw new Error("월 합계가 표시 가능한 금액 범위를 초과했습니다.");
  }
  const breakdown = Array.from(groups, ([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
  return { income, expense: months[0].amount, months, breakdown };
}

export type Totals = ReturnType<typeof summarize>;
