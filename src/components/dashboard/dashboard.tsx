import { useState } from "react";
import { LoadingPanel } from "@/components/ui/loading";
import { useRouter, useSearchParams } from "next/navigation";
import { usePreferences } from "@/components/layout/preferences";
import { Setup } from "./setup";
import { Wallet, CalendarClock, ChevronRight, Plus } from "lucide-react";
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
  demo: boolean;
  today: string;
  rows: Transaction[];
  expenses: FixedExpense[] | null;
  totals: Totals;
};

export function Dashboard({ demo, today, rows, expenses, totals }: Props) {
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
  const { daily, ready } = usePreferences();
  const query = useSearchParams();
  const router = useRouter();
  const [setup, setSetup] = useState<boolean | null>(null);
  const requested = query.get("setup") === "1";
  const firstVisit = !query.has("summary") && !budget && !daily && !base.legacy && !override.legacy;
  const valid = base.status !== "error" && !loading && ready;
  if (current && (!ready || loading || base.legacy === undefined || override.legacy === undefined)) {
    return <LoadingPanel label="예산을 확인하고 있어요"/>;
  }
  if (metrics && expenses && valid && (requested || (setup ?? firstVisit))) {
    const target = override.amount ? override : base;
    return <Setup today={today} expenses={expenses} rows={rows} initial={budget} monthly={!!override.amount}
      demo={demo} daily={daily} synced={target.synced} save={target.save}
      close={() => { setSetup(false); if (requested) router.replace("/"); }}/>;
  }
  const available = metrics?.available ?? null;
  const details = !!metrics && valid && query.get("summary") === "1";
  if (metrics && valid && !details) return <>
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="min-w-0 space-y-4 md:space-y-5">
        <DailyWallet metrics={metrics} start={() => setSetup(true)}/>
        <TransactionTrigger className="action min-h-[54px] w-full text-[17px]"><Plus size={21}/>지출 기록하기</TransactionTrigger>
      </div>
      <section className="surface">
        <div className="flex items-center justify-between">
          <h2>오늘 지출</h2>
          <Link prefetch={false} className="text-link flex items-center text-sm" href={listUrl + "&type=expense&date=" + today}>오늘 지출 전체 보기<ChevronRight size={16}/></Link>
        </div>
        <TransactionList today={today} rows={rows.filter(t => t.date === today && t.amount < 0).slice(0, 3)} empty="첫 지출을 기록해 보세요."/>
      </section>
      <section className="surface border-t pt-3 md:pt-6 lg:col-span-2">
        <Link prefetch={false} href={monthLink("/dashborad", month) + "&summary=1"} className="menu-row">
          <span><Wallet/></span>
          <div className="min-w-0 flex-1">이번 달 생활비
            <p className="hint mt-0.5 font-normal">{available !== null && available < 0 ? "결제 예정액 포함 부족액" : "결제 예정액을 뺀 잔액"}</p>
          </div>
          <strong className={"max-w-[40%] break-all text-right " + (available !== null && available < 0 ? "text-expense" : "")}>
            {available === null ? "예산 설정" : won(Math.abs(available))}
          </strong><ChevronRight/>
        </Link>
        <Link href="/scheduled" className="menu-row">
          <span className="bg-violet-500/10 text-violet-600 dark:text-violet-300"><CalendarClock/></span>
          <div className="min-w-0 flex-1">월 고정지출
            <p className="hint mt-0.5 truncate font-normal">{pending.length ?
              (pending[0].due ? pending[0].due + "일 · " : "") + pending[0].title + (pending.length > 1 ? " 외 " + (pending.length - 1) + "건" : "")
              : metrics.bills.length ? "모두 결제했어요" : "고정비나 약속을 추가해 보세요"}</p>
          </div>
          <strong className="max-w-[40%] break-all text-right">{won(metrics.reserved)}</strong><ChevronRight/>
        </Link>
      </section>
    </div>
  </>;
  return <>
    {details && <div className="space-y-4">
      <Link className="text-link" href="/">← 홈으로</Link>
      {available !== null && metrics && <section className="rounded-3xl bg-accent p-6">
        <h2>{available < 0 ? "이번 달 부족액" : "이번 달 남은 생활비"}</h2>
        <strong className="mt-2 block break-all text-3xl">{won(Math.abs(available))}</strong>
        <p className="hint mt-3">월 예산 {won(budget ?? 0)}에서 지출 {won(totals.expense)}과 결제 예정액 {won(metrics.reserved)}을 뺐어요.</p>
      </section>}
    </div>}
    <Summary today={today} month={month} currentMonth={today.slice(0, 7)} income={totals.income} expense={totals.expense}>
      {!current || loading ? null : base.status === "error" || !metrics
        ? <p role="alert" className="hint mt-4">예산 또는 고정비를 불러오지 못해 예상 금액을 표시할 수 없습니다.</p>
        : <Outlook metrics={metrics} budget={budget}/>}
    </Summary>
    <section className="surface">
      <div className="mb-1 flex items-center justify-between">
        <h2>{Number(month.slice(-2))}월 최근 거래</h2>
        <Link prefetch={false} className="text-link text-sm" href={listUrl + "&view=month"}>월 거래 전체 보기</Link>
      </div>
      <TransactionList today={today} rows={recent}/>
    </section>
  </>;
}
