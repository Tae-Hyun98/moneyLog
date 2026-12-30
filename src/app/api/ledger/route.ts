import { validMonth } from "@/lib/calendar";
import { emptyPlan, planError } from "@/lib/monthly-plan";
import { loadBudgets } from "@/lib/supabase/budgets";
import { loadFixedExpenses } from "@/lib/supabase/fixed-expenses";
import { authClient, currentUser } from "@/lib/supabase/server";
import { loadTransactions } from "@/lib/supabase/transactions";
import { getToday } from "@/lib/today";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401, headers });
  const params = new URL(request.url).searchParams;
  const month = params.get("month");
  const owner = user.id;
  if (month !== null) {
    if (!validMonth(month) || month > (await getToday()).iso.slice(0, 7)) {
      return new Response(null, { status: 400, headers });
    }
    const rows = await loadTransactions(month, "statistics", undefined, user);
    if (!rows) return new Response(null, { status: 503, headers });
    return Response.json({ owner, rows }, { headers });
  }
  if (params.has("plan")) {
    const client = await authClient();
    if (!client) return new Response(null, { status: 401, headers });
    const { data, error } = await client.from("monthly_plans")
      .select("gross, exempt, income_tax, local_tax, other, expenses, revision")
      .eq("user_id", owner).maybeSingle();
    if (error || (data && planError(data))) return new Response(null, { status: 503, headers });
    return Response.json({ owner, plan: data ?? emptyPlan, revision: data?.revision ?? null }, { headers });
  }
  const [budget, expenses] = await Promise.all([loadBudgets(owner), loadFixedExpenses(user)]);
  return Response.json({ owner, budget, expenses, preferences: user.preferences }, { headers });
}
