import Link from "next/link";
import { Title } from "@/components/layout/title";
import { Summary } from "@/components/dashboard/summary";
import { Trend } from "@/components/statistics/trend";
import { Breakdown } from "@/components/statistics/breakdown";
import { TransactionList } from "@/components/transactions/list";
import { Card } from "@/components/ui/card";
import { transactionsFor } from "@/lib/demo";
import { getToday } from "@/lib/today";

export default async function Dashboard() {
  const today = await getToday();
  const transactions = transactionsFor(today.iso);
  return <>
    <Title title="대시보드"/>
    <Summary month={today.iso.slice(0, 7)}/>
    <section className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
      <Trend today={today}/>
      <Breakdown/>
    </section>
    <Card>
      <div className="mb-3 flex items-center justify-between"><h2>최근 거래</h2><Link className="text-link text-[13px]" href="/transactions">전체 보기</Link></div>
      <TransactionList rows={transactions.slice(0,5)}/>
    </Card>
  </>;
}
