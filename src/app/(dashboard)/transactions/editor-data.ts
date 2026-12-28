"use server";

import { validMonth } from "@/lib/calendar";
import { validDate } from "@/lib/ledger";
import { getToday } from "@/lib/today";
import { loadTransactions } from "@/lib/supabase/transactions";
import { loadFixedExpenses } from "@/lib/supabase/fixed-expenses";

export async function editorData(id?: string, period?: string, day?: string) {
  const { iso: today } = await getToday();
  const current = today.slice(0, 7);
  const month = validMonth(period) && period <= current ? period : current;
  const date = typeof day === "string" && validDate(day) && day.startsWith(month) && day <= today ? day : "";
  const view = id ? "edit" : "new";
  const [rows, expenses, context] = await Promise.all([
    loadTransactions(current, view, id),
    loadFixedExpenses(),
    loadTransactions(current, id ? "list" : "dashboard"),
  ]);
  if (rows && context) rows.push(...context.filter(row => row.id !== id));
  return { today, month, date, id, rows, expenses };
}
