import Link from "next/link";
import { useBudget } from "@/components/budget/use-budget";
import { TransactionList } from "@/components/transactions/list";
import { Card } from "@/components/ui/card";
import { dashboardMetrics } from "@/lib/dashboard";
import { monthLink } from "@/lib/calendar";
import type { Totals } from "@/lib/ledger";
import type { FixedExpense } from "@/lib/monthly-plan";
import type { Transaction } from "@/types/transaction";
import { Summary } from "./summary";
import { Outlook, Schedule } from "./outlook";

type Props = {
  save: typeof import("@/app/(dashboard)/transactions/actions").changeTransaction;
  today: string;
  rows: Transaction[];
  expenses: FixedExpense[] | null;
  totals: Totals;
  children: React.ReactNode;
};

export function Dashboard({ save, today, rows, expenses, totals, children }: Props) {
  const month = totals.months[0].key;
  const current = month === today.slice(0, 7);
  const base = useBudget("default");
  const override = useBudget(month);
  const budget = override.amount ?? base.amount ?? null;
  const loading = base.amount === undefined || override.amount === undefined;
  const metrics = current && expenses ? dashboardMetrics(rows, expenses, today, budget) : null;
  return <>
    <Summary today={today} month={month} currentMonth={today.slice(0, 7)} income={totals.income} expense={totals.expense}>
      {!current || loading ? null : base.status === "error" || !metrics
        ? <p role="alert" className="hint mt-4">예산 또는 고정비를 불러오지 못해 예상 금액을 표시할 수 없습니다.</p>
        : <Outlook metrics={metrics} budget={budget}/>}
    </Summary>
    <section className={metrics ? "grid gap-5 md:gap-6 lg:grid-cols-[1.55fr_1fr]" : "grid"}>
      <Card className="min-w-0 rounded-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h2>{current ? "최근 거래" : Number(month.slice(-2)) + "월 최근 거래"}</h2>
          <Link className="text-link text-sm" href={monthLink("/transactions", month)}>전체 보기 ›</Link>
        </div>
        <TransactionList today={today} rows={rows.filter(t => t.date.startsWith(month)).slice(0, 5)}/>
      </Card>
      {metrics && <Schedule metrics={metrics} today={today} save={save}/>}
    </section>
    {children}
  </>;
}
