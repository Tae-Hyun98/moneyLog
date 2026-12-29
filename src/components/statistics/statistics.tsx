import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useBudget } from "@/components/budget/use-budget";
import { Meter } from "@/components/dashboard/daily-wallet";
import { SignedAmount } from "@/components/ui/signed-amount";
import type { Totals } from "@/lib/ledger";
import { usageLabel, won } from "@/lib/money";
import { monthLink } from "@/lib/calendar";
import { Breakdown } from "./breakdown";
import { Trend } from "./trend";

export function Statistics({ totals, today }: { totals: Totals; today: string }) {
  const { expense, income, months, breakdown } = totals;
  const month = months[0].key;
  const [trend, setTrend] = useState(false);
  const base = useBudget("default");
  const monthly = useBudget(month);
  const budget = monthly.amount ?? base.amount;
  return <>
    <section className="grid items-center gap-5 rounded-3xl bg-accent p-5 sm:p-7 lg:grid-cols-2 lg:gap-12">
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base">{months[0].month} 지출{today.startsWith(month) && <span className="hint ml-2 font-normal">{Number(today.slice(-2))}일 기준</span>}</h2>
          <Link prefetch={false} className="text-link inline-flex items-center text-sm" href={monthLink("/transactions", month) + "&view=month"}>내역 보기<ChevronRight size={16}/></Link>
        </div>
        <strong className="mt-1 block break-all text-[34px] tracking-tight">{won(expense)}</strong>
        {budget === undefined ? <div role="status" className="mt-3 h-10">
          <span className="sr-only">월 예산 조회 중</span>
          <div className="h-2 rounded-full bg-foreground/10 motion-safe:animate-pulse"/>
        </div> : budget ? <>
          <Meter spent={expense} budget={budget}/>
          <p className="hint flex flex-wrap justify-between gap-2"><span>월 예산 {won(budget)}</span><b>{usageLabel(expense, budget)} 사용</b></p>
        </> : base.status === "error" ? <p role="alert">예산을 불러오지 못했어요.</p> :
          budget === null && <Link prefetch={false} className="text-link mt-2" href={monthLink("/dashborad", month) + "&summary=1"}>월 예산 정하기</Link>}
      </div>
      <dl className="space-y-3 border-t border-foreground/10 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
        {[["수입", income], ["순수입", income - expense]].map(([label, value]) =>
          <div className="flex justify-between gap-3" key={label}><dt>{label}</dt>
            <dd className="break-all text-right text-lg font-bold"><SignedAmount value={Number(value)}/></dd></div>)}
      </dl>
    </section>
    <div className="tabs lg:hidden">
      <button aria-pressed={!trend} onClick={() => setTrend(false)}>카테고리별</button>
      <button aria-pressed={trend} onClick={() => setTrend(true)}>최근 6개월</button>
    </div>
    <section className="grid gap-6 lg:grid-cols-2">
      <div className={trend ? "hidden lg:block" : ""}><Breakdown month={month} expense={expense} breakdown={breakdown}/></div>
      <div className={trend ? "" : "hidden lg:block"}><Trend today={today} months={months}/></div>
    </section>
  </>;
}
