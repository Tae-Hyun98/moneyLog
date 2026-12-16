import { TransactionBrowser } from "@/components/transactions/browser";
import { getToday } from "@/lib/today";
import { transactionsFor } from "@/lib/demo";
import { Title } from "@/components/layout/title";
import { Card } from "@/components/ui/card";

export default async function Transactions() {
  const today = await getToday();
  return <><Title title="거래 내역"/><Card><TransactionBrowser transactions={transactionsFor(today.iso)}/></Card></>;
}
