import { redirect } from "next/navigation";
import { Planner } from "@/components/plan/planner";
import { emptyPlan, planError } from "@/lib/monthly-plan";
import { currentUser, authClient } from "@/lib/supabase/server";

export default async function PlanPage() {
  const client = await authClient();
  if (!client) return <Planner demo initial={emptyPlan} revision={null}/>;
  const user = await currentUser();
  if (!user) redirect("/login");
  const { data, error } = await client.from("monthly_plans")
    .select("gross, exempt, income_tax, local_tax, other, expenses, revision")
    .eq("user_id", user.id).maybeSingle();
  if (error || (data && planError(data))) {
    return <p role="alert">급여와 고정비를 불러오지 못했습니다. 연결과 monthly_plans 테이블을 확인한 후 새로고침해 주세요.</p>;
  }
  return <Planner demo={false} initial={data ?? emptyPlan} revision={data?.revision ?? null}/>;
}
