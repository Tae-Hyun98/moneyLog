import { pageMetadata } from "@/lib/metadata";
import { getToday } from "@/lib/today";
import { CachedPlanner } from "@/components/plan/planner";

export const metadata = pageMetadata(
  "급여·고정비",
  "급여와 공제액으로 예상 실수령액을 확인하고 정기 지출과 결제일을 관리하세요.",
  "/plan",
);

export default async function PlanPage() {
  const month = (await getToday()).iso.slice(0, 7);
  return <CachedPlanner month={month}/>;
}
