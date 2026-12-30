"use server";

import { revalidatePath } from "next/cache";
import { authClient, currentUser } from "@/lib/supabase/server";
import { getToday } from "@/lib/today";
import { dashboardMetrics } from "@/lib/dashboard";
import { loadTransactions } from "@/lib/supabase/transactions";
import { loadFixedExpenses } from "@/lib/supabase/fixed-expenses";
import { validDate, validEntry } from "@/lib/ledger";
import { calendarMonth, validMonth } from "@/lib/calendar";
import type { Transaction } from "@/types/transaction";

export async function deleteTransactions(ids: string[], period: string): Promise<string | null> {
  const monthly = validMonth(period);
  if (typeof period !== "string" || (!monthly && !validDate(period)) ||
      !Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length ||
      ids.some(id => typeof id !== "string" || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))) {
    return "삭제할 거래와 조회 기간을 확인해 주세요.";
  }
  const [client, user] = await Promise.all([authClient(true), currentUser()]);
  if (!client || !user) return "로그인 상태를 확인해 주세요.";
  const days = monthly ? calendarMonth(period + "-01").days : [period];
  // PostgREST 요청 주소 길이를 제한하고, 확인 후 새로 등록된 거래는 제외한다.
  for (let start = 0; start < ids.length; start += 100) {
    const batch = ids.slice(start, start + 100);
    const { error, count } = await client.from("transactions").delete({ count: "exact" })
      .eq("user_id", user.id).gte("date", days[0]).lte("date", days[days.length - 1]).in("id", batch);
    if (error || count !== batch.length) {
      return "일부 거래가 변경됐거나 삭제되지 않았어요. 남은 내역을 확인해 주세요.";
    }
  }
  revalidatePath("/transactions/[id]/edit", "page");
  return null;
}

export async function changeTransaction(id: string | null, entry: Omit<Transaction, "id"> | null, payment?: Transaction): Promise<string | Transaction> {
  const client = await authClient(true);
  const user = await currentUser();
  if (!client || !user) return "로그인 상태를 확인해 주세요.";
  if (id !== null && (typeof id !== "string" || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))) {
    return "거래 번호를 확인해 주세요.";
  }
  const table = client.from("transactions");
  let query;
  if (entry === null && id) {
    query = table.delete().eq("user_id", user.id).eq("id", id);
    if (payment) {
      if (!validEntry(payment) || payment.id !== id || payment.amount >= 0 ||
          !payment.fixed_expense_id) return "결제 정보를 확인해 주세요.";
      query = query.eq("fixed_expense_id", payment.fixed_expense_id).eq("memo", payment.memo).eq("date", payment.date).eq("title", payment.title)
        .eq("amount", payment.amount).eq("category", payment.category);
    }
  } else {
    if (!validEntry(entry)) return "거래 입력값을 확인해 주세요.";
    const { date, title, amount, category, memo } = entry;
    const { iso } = await getToday();
    if (date > iso) return "오늘까지의 거래만 기록할 수 있습니다.";
    if (!id && entry.fixed_expense_id != null) {
      const month = iso.slice(0, 7);
      if (!date.startsWith(month) || date > iso || amount >= 0) return "이번 달 결제일과 금액을 확인해 주세요.";
      const [expenses, rows] = await Promise.all([loadFixedExpenses(), loadTransactions(month, "list")]);
      if (!expenses || !rows) return "고정비 정보를 불러오지 못했습니다.";
      const { bills } = dashboardMetrics(rows, expenses, iso, null);
      if (!bills.some(b => b.title.trim() === title.trim() && b.id === entry.fixed_expense_id && !b.match)) {
        return "이미 등록되었거나 고정비가 변경됐습니다. 새로고침해 주세요.";
      }
    }
    const fields = { date, title: title.trim(), amount, category, memo };
    query = id
      ? table.update(fields).eq("user_id", user.id).eq("id", id)
      : table.insert({ ...fields, fixed_expense_id: entry.fixed_expense_id ?? null });
  }
  const { data, error } = await query.select("id,date,title,amount,category,memo,fixed_expense_id").maybeSingle();
  if (error?.code === "23505") return "이미 등록된 결제입니다. 거래 내역을 확인해 주세요.";
  if (error) return "거래를 저장하지 못했습니다. 연결 상태를 확인해 주세요.";
  if (!data && payment) return "거래가 변경되었거나 이미 삭제되었습니다. 새로고침해 주세요.";
  if (!data) return "해당 거래가 없거나 변경 권한이 없습니다.";
  if (id) revalidatePath("/transactions/" + id + "/edit");
  return data;
}
