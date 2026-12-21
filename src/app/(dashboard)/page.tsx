import { Ledger, type LedgerPageProps } from "@/components/transactions/ledger";

export default function Page({ searchParams }: LedgerPageProps) {
  return <Ledger title="대시보드" view="dashboard" searchParams={searchParams}/>;
}
