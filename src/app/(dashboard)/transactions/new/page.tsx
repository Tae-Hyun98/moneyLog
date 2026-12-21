import { Ledger, type LedgerPageProps } from "@/components/transactions/ledger";

export default function Page({ searchParams }: LedgerPageProps) {
  return <Ledger view="new" searchParams={searchParams}/>;
}
