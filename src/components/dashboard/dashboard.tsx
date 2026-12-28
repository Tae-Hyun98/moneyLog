import { CalendarClock, ChevronRight, Plus } from "lucide-react";
import { won } from "@/lib/money";
import { DailyWallet } from "./daily-wallet";
import Link from "next/link";
import { TransactionTrigger } from "@/components/transactions/trigger";
import { useBudget } from "@/components/budget/use-budget";
import { TransactionList } from "@/components/transactions/list";
import { dashboardMetrics } from "@/lib/dashboard";
import { monthLink } from "@/lib/calendar";
import type { Totals } from "@/lib/ledger";
import type { FixedExpense } from "@/lib/monthly-plan";
import type { Transaction } from "@/types/transaction";
import { Summary } from "./summary";
import { Outlook } from "./outlook";

type Props = {
  save: typeof import("@/app/(dashboard)/transactions/actions").changeTransaction;
  today: string;
  rows: Transaction[];
  expenses: FixedExpense[] | null;
  totals: Totals;
};

export function Dashboard({ save, today, rows, expenses, totals }: Props) {
  const month = totals.months[0].key;
  const current = month === today.slice(0, 7);
  const base = useBudget("default");
  const override = useBudget(month);
  const budget = override.amount ?? base.amount ?? null;
  const loading = base.amount === undefined || override.amount === undefined;
  const metrics = current && expenses ? dashboardMetrics(rows, expenses, today, budget) : null;
  const pending = metrics?.bills.filter(bill => !bill.match) ?? [];
  const recent = rows.filter(t => t.date.startsWith(month)).slice(0, 5);
  const listUrl = monthLink("/transactions", month);
  return <>
    {metrics && <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
      <div className="min-w-0 space-y-4">
        <DailyWallet spent={metrics.todaySpent}/>
        <TransactionTrigger className="action min-h-[54px] w-full text-[17px]"><Plus size={21}/>지출 기록하기</TransactionTrigger>
      </div>
      <section className="surface">
        <div className="flex items-center justify-between">
          <h2>오늘 쓴 내역</h2>
          <Link className="text-link flex items-center text-sm" href={listUrl + "&date=" + today}>전체 보기<ChevronRight size={16}/></Link>
        </div>
        <TransactionList today={today} rows={rows.filter(t => t.date === today).slice(0, 2)} empty="오늘은 아직 기록이 없어요."/>
        <Link href="/scheduled" className="menu-row mt-2 rounded-t-none border-t pt-4">
          <span><CalendarClock/></span>
          <div className="min-w-0 flex-1">월 고정지출
            <p className="hint mt-0.5 truncate font-normal">{pending.length ?
              (pending[0].due ? pending[0].due + "일 · " : "") + pending[0].title + (pending.length > 1 ? " 외 " + (pending.length - 1) + "건" : "")
              : metrics.bills.length ? "모두 결제했어요" : "고정비나 약속을 추가해 보세요"}</p>
          </div>
          <strong className="max-w-[40%] break-all text-right">{won(metrics.reserved)}</strong><ChevronRight/>
        </Link>
      </section>
    </div>}
    <Summary today={today} month={month} currentMonth={today.slice(0, 7)} income={totals.income} expense={totals.expense}>
      {!current || loading ? null : base.status === "error" || !metrics
        ? <p role="alert" className="hint mt-4">예산 또는 고정비를 불러오지 못해 예상 금액을 표시할 수 없습니다.</p>
        : <Outlook metrics={metrics} budget={budget}/>}
    </Summary>
    <section className="surface">
      <div className="mb-1 flex items-center justify-between">
        <h2>{Number(month.slice(-2))}월 최근 거래</h2>
        <Link className="text-link text-sm" href={listUrl + "&view=month"}>전체 보기</Link>
      </div>
      <TransactionList today={today} rows={recent}/>
    </section>
  </>;
}
