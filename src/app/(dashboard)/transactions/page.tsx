import { pageMetadata } from "@/lib/metadata";
import { Ledger, type LedgerPageProps } from "@/components/transactions/ledger";

export const metadata = pageMetadata(
  "거래 내역",
  "월별 수입과 지출을 날짜, 유형, 카테고리로 검색하고 조회 결과를 CSV로 저장하세요.",
  "/transactions",
);

export default function Page({ searchParams }: LedgerPageProps) {
  return <Ledger title="거래 내역" view="list" searchParams={searchParams}/>;
}
