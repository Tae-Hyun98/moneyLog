"use server";

import { revalidatePath } from "next/cache";
import { authClient, currentUser } from "@/lib/supabase/server";

export async function changeBudget(period: string, amount: number | null, previous: number | null) {
  if (typeof period !== "string" || !/^(default|(?!0000)\d{4}-(0[1-9]|1[0-2]))$/.test(period)) {
    return "적용할 월을 확인해 주세요.";
  }
  for (const value of [amount, previous]) {
    if (value !== null && (!Number.isSafeInteger(value) || value < 1)) {
      return "예산은 1원 이상의 정수로 입력해 주세요.";
    }
  }
  const user = await currentUser();
  const client = await authClient(true);
  if (!client || !user) return "로그인 상태를 확인해 주세요.";

  // 다른 기기에서 먼저 변경한 금액을 덮어쓰지 않습니다.
  const table = client.from("budgets");
  const query = previous === null
    ? table.insert({ user_id: user.id, period, amount })
    : (amount === null ? table.delete() : table.update({ amount }))
      .eq("user_id", user.id).eq("period", period).eq("amount", previous);
  const { data, error } = await query.select("period").maybeSingle();
  if (error && error.code !== "23505") return "예산을 저장하지 못했습니다. 연결 상태를 확인해 주세요.";
  revalidatePath("/", "layout");
  if (!data) return "다른 곳에서 변경된 예산입니다. 창을 닫고 금액을 다시 확인해 주세요.";
  return null;
}
