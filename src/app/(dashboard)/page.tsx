import { Ledger } from "@/components/transactions/ledger";
import { Title } from "@/components/layout/title";

export default function Page() {
  return <><Title title="대시보드"/><Ledger view="dashboard"/></>;
}
