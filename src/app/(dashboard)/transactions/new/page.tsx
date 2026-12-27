import { pageMetadata } from "@/lib/metadata";
import { Ledger, type LedgerPageProps } from "@/components/transactions/ledger";

export const metadata = pageMetadata(
  "거래 등록",
  "거래일과 금액, 카테고리, 메모를 입력해 수입이나 지출을 기록하세요.",
  "/transactions/new",
);

export default function Page({ searchParams }: LedgerPageProps) {
  return <Ledger view="new" searchParams={searchParams}/>;
}
