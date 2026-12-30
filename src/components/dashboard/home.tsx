import { pageMetadata } from "@/lib/metadata";
import { Ledger, type LedgerPageProps } from "@/components/transactions/ledger";

export const dashboardMetadata = pageMetadata(
  "원스냅 (WonSnap) | 월 예산과 하루 사용 가능액을 보는 가계부",
  "월 예산과 고정비를 바탕으로 오늘 쓸 수 있는 금액을 확인하세요. 원스냅에서 수입과 지출을 기록하고 월별 소비 흐름을 비교할 수 있습니다.",
  "/dashboard",
);

export function DashboardHome({ searchParams }: LedgerPageProps) {
  return <Ledger title="대시보드" view="dashboard" searchParams={searchParams}/>;
}
