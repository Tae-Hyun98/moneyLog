import { pageMetadata } from "@/lib/metadata";
import { Ledger, type LedgerPageProps } from "@/components/transactions/ledger";

export const metadata = pageMetadata(
  "소비 통계",
  "조회한 달까지 6개월의 지출 추이와 카테고리별 소비 금액 및 비율을 비교하세요.",
  "/statistics",
);

export default function Page({ searchParams }: LedgerPageProps) {
  return <Ledger title="소비 통계" view="statistics" searchParams={searchParams}/>;
}
