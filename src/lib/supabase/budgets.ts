import { authClient } from "./server";

export type BudgetSource = {
  owner: string;
  values: Record<string, number> | "local" | "error";
};

export async function loadBudgets(owner: string): Promise<BudgetSource> {
  const client = await authClient();
  if (!client) return { owner, values: "error" };
  const values: Record<string, number> = {};
  for (let offset = 0; ; ) {
    const { data, error, count } = await client.from("budgets")
      .select("period, amount", { count: "exact" }).eq("user_id", owner)
      .order("period").range(offset, offset + 499);
    if (error) {
      // 마이그레이션 적용 전에는 기존 계정별 브라우저 저장 방식을 유지합니다.
      return { owner, values: error.code === "PGRST205" || error.code === "42P01" ? "local" : "error" };
    }
    for (const row of data) values[row.period] = row.amount;
    offset += data.length;
    if (!data.length || offset >= (count ?? Infinity)) break;
  }
  return { owner, values };
}
