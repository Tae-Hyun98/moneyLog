import { Ledger, type LedgerPageProps } from "@/components/transactions/ledger";

export default function Page({ searchParams }: LedgerPageProps) {
  return <Ledger title="소비 통계" view="statistics" searchParams={searchParams}/>;
}
