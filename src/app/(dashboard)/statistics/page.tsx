import { Ledger } from "@/components/transactions/ledger";
import { Title } from "@/components/layout/title";

export default function Page() {
  return <><Title title="소비 통계"/><Ledger view="statistics"/></>;
}
