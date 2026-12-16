import Link from "next/link";
import { Title } from "@/components/layout/title";
import { Summary } from "@/components/dashboard/summary";
import { Trend } from "@/components/statistics/trend";
import { Breakdown } from "@/components/statistics/breakdown";
import { TransactionList } from "@/components/transactions/list";
import { Card } from "@/components/ui/card";
import { transactions } from "@/lib/demo";

export default function Dashboard() {
  return <>
    <Title title="대시보드"/>
    <Summary/>
    <section className="grid gap-5 xl:grid-cols-[1.65fr_1fr]"><Trend/><Breakdown/></section>
    <Card>
      <div className="mb-2 flex justify-between"><h2>최근 거래</h2><Link className="text-primary" href="/transactions">전체 보기 →</Link></div>
      <TransactionList rows={transactions.slice(0,5)}/>
    </Card>
  </>;
}
