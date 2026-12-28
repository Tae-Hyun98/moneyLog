"use server";

import { revalidatePath } from "next/cache";
import { planError, type MonthlyPlan } from "@/lib/monthly-plan";
import { authClient, currentUser } from "@/lib/supabase/server";

export async function savePlan(plan: MonthlyPlan, previous: string | null) {
  const user = await currentUser();
  const client = await authClient(true);
  if (!client || !user) return { error: "다시 로그인해 주세요." };
  const problem = planError(plan);
  if (problem) return { error: problem };
  if (previous !== null && (typeof previous !== "string" || !/^[a-f0-9-]{36}$/.test(previous))) {
    return { error: "새로고침 후 다시 시도해 주세요." };
  }
  const { gross, exempt, income_tax, local_tax, other, expenses } = plan;
  if (expenses.some(item => !item.id)) return { error: "새로고침 후 다시 저장해 주세요." };
  const revision = crypto.randomUUID();
  const fields = { gross, exempt, income_tax, local_tax, other, revision,
    expenses: expenses.map(({ id, title, amount, day, month }) => ({ id, title: title.trim(), amount, day, month })) };
  const table = client.from("monthly_plans");
  const query = previous
    ? table.update(fields).eq("user_id", user.id).eq("revision", previous)
    : table.insert({ ...fields, user_id: user.id });
  const { data, error } = await query.select("revision").maybeSingle();
  if (error && error.code !== "23505") return { error: "저장하지 못했습니다. 연결 상태를 확인해 주세요." };
  if (!data) return { error: "다른 곳에서 먼저 저장했습니다. 새로고침 후 확인해 주세요." };
  revalidatePath("/", "layout");
  return { revision };
}
