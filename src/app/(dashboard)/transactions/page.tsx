import { TransactionBrowser } from "@/components/transactions/browser";
import { Title } from "@/components/layout/title";
import { Card } from "@/components/ui/card";

export default function Transactions() {
  return <><Title title="거래 내역"/><Card><TransactionBrowser/></Card></>;
}
