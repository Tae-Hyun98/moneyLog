import { Ledger } from "@/components/transactions/ledger";
import { Title } from "@/components/layout/title";

export default function Page() {
  return <><Title title="거래 내역"/><Ledger view="list"/></>;
}
