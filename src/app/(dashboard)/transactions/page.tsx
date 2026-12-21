import { Ledger, type LedgerPageProps } from "@/components/transactions/ledger";

export default function Page({ searchParams }: LedgerPageProps) {
  return <Ledger title="거래 내역" view="list" searchParams={searchParams}/>;
}
