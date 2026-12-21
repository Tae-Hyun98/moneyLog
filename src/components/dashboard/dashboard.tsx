import Link from "next/link";
import { useBudget } from "@/components/budget/use-budget";
import { TransactionList } from "@/components/transactions/list";
import { Card } from "@/components/ui/card";
import { dashboardMetrics } from "@/lib/dashboard";
import type { Totals } from "@/lib/ledger";
import type { FixedExpense } from "@/lib/monthly-plan";
import type { Transaction } from "@/types/transaction";
import { Summary } from "./summary";
import { Outlook, Schedule } from "./outlook";

type Props = {
  today: string;
  rows: Transaction[];
  expenses: FixedExpense[] | null;
  totals: Totals;
  children: React.ReactNode;
};

export function Dashboard({ today, rows, expenses, totals, children }: Props) {
  const month = today.slice(0, 7);
  const base = useBudget("default");
  const override = useBudget(month);
  const budget = override.amount ?? base.amount ?? null;
  const loading = base.amount === undefined || override.amount === undefined;
  const metrics = dashboardMetrics(rows, expenses ?? [], today, budget);
  return <>
    <Summary month={month} income={totals.income} expense={totals.expense}>
      {loading ? null : base.status === "error" || !expenses
        ? <p role="alert" className="hint mt-4">예산 또는 고정비를 불러오지 못해 예상 금액을 표시할 수 없습니다.</p>
        : <Outlook metrics={metrics} budget={budget}/>}
    </Summary>
    {children}
    <section className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
      <Card className="min-w-0">
        <div className="mb-3 flex items-center justify-between">
          <h2>이번 달 최근 거래</h2><Link className="text-link text-[13px]" href="/transactions">전체 보기</Link>
        </div>
        <TransactionList rows={rows.filter(t => t.date.startsWith(month)).slice(0, 5)}/>
      </Card>
      {expenses && <Schedule metrics={metrics}/>}
    </section>
  </>;
}
