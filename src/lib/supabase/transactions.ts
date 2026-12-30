import { redirect } from "next/navigation";
import { authClient, currentUser, type VerifiedUser } from "./server";
import { monthKey } from "@/lib/ledger";
import type { Transaction } from "@/types/transaction";

type TransactionScope = "list" | "dashboard" | "statistics" | "frequent" | "new" | "edit";

export async function loadTransactions(month: string, view: TransactionScope, id?: string, verified?: VerifiedUser) {
  const client = await authClient();
  if (!client) return null;
  const user = verified ?? await currentUser();
  if (!user) redirect("/login");
  const rows: Transaction[] = [];
  if (view === "new") return rows;
  if (id && !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) return rows;

  let total: number | null = null;
  while (true) {
    const countRows = !id && rows.length === 0;
    let query = client.from("transactions").select("id,date,title,amount,category,memo,fixed_expense_id",
      countRows ? { count: "exact" } : {})
      .eq("user_id", user.id)
      .order("date", { ascending: false }).order("created_at", { ascending: false })
      .order("id", { ascending: false });
    if (id) query = query.eq("id", id);
    if (!id) {
      const previous = view === "dashboard" ? 1 : view === "statistics" || view === "frequent" ? 5 : 0;
      const start = monthKey(month, -previous);
      query = query.gte("date", (start < "0001-01" ? "0001-01" : start) + "-01");
      if (month !== "9999-12") query = query.lt("date", monthKey(month, 1) + "-01");
    }
    const { data, error, count } = await query.range(rows.length, rows.length + 499);
    if (error) throw new Error("거래를 불러올 수 없습니다.");
    // 프로젝트의 응답 행 제한이 500보다 작아도 중간 페이지에서 멈추지 않는다.
    if (countRows) total = count;
    rows.push(...data);
    if (!data.length || id || (total !== null && rows.length >= total)) return rows;
  }
}
