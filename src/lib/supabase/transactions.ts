import { redirect } from "next/navigation";
import { authClient, currentUser } from "./server";
import { monthKey } from "@/lib/ledger";
import type { Transaction } from "@/types/transaction";

export async function loadTransactions(today: string, view: string, id?: string) {
  const client = await authClient();
  if (!client) return null;
  const user = await currentUser();
  if (!user) redirect("/login");
  const rows: Transaction[] = [];
  if (view === "new") return rows;
  if (id && !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) return rows;

  while (true) {
    let query = client.from("transactions").select("id,date,title,amount,category,memo")
      .eq("user_id", user.id)
      .order("date", { ascending: false }).order("created_at", { ascending: false })
      .order("id", { ascending: false });
    if (id) query = query.eq("id", id);
    if (view === "dashboard" || view === "statistics") {
      query = query.gte("date", monthKey(today, -5) + "-01").lt("date", monthKey(today, 1) + "-01");
    }
    const { data, error } = await query.range(rows.length, rows.length + 499);
    if (error) throw new Error("거래를 불러올 수 없습니다.");
    rows.push(...data);
    if (data.length === 0 || id) return rows;
  }
}
