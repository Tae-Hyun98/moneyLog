import { expenseError, type FixedExpense } from "@/lib/monthly-plan";
import { authClient, currentUser, type VerifiedUser } from "./server";

export async function loadFixedExpenses(verified?: VerifiedUser): Promise<FixedExpense[] | null> {
  const client = await authClient();
  if (!client) return [];
  const user = verified ?? await currentUser();
  if (!user) return null;
  const { data, error } = await client.from("monthly_plans").select("expenses")
    .eq("user_id", user.id).maybeSingle();
  if (error || (data && expenseError(data.expenses))) return null;
  return data?.expenses ?? [];
}
