import { BudgetPanel } from "@/components/budget/panel";
import { Card } from "@/components/ui/card";
import { SignedAmount } from "@/components/ui/signed-amount";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { monthLink } from "@/lib/calendar";

export function Summary({ today, month, currentMonth, income, expense, children }: {
  today: string; month: string; currentMonth: string; income: number; expense: number; children: React.ReactNode;
}) {
  const figures = [
    { label: "수입", amount: income },
    { label: "지출", amount: -expense },
    { label: "순수입", amount: income - expense },
  ];
  return (
    <Card className="grid gap-5 lg:grid-cols-[1.55fr_1fr] lg:gap-8">
      <div className="min-w-0 space-y-4">
        <BudgetPanel month={month} currentMonth={currentMonth} spent={expense}/>
        {children}
      </div>
      <section className="min-w-0 border-t pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
        <div className="flex items-center justify-between">
          <h2>{Number(month.slice(-2))}월 요약{month === currentMonth && (
            <span className="hint ml-2 font-normal">{Number(today.slice(-2))}일 기준</span>
          )}</h2>
          <Link className="text-link inline-flex min-h-11 items-center text-sm" href={monthLink("/statistics", month)}>
            소비 통계<ChevronRight size={16} aria-hidden/>
          </Link>
        </div>
        <dl className="mt-2 grid gap-3 lg:mt-4 lg:gap-4">
          {figures.map(({ label, amount }) => (
            <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-3 last:border-t last:pt-3">
              <dt className="shrink-0 font-medium text-muted-foreground">{label}</dt>
              <dd className="ml-auto break-all text-right text-lg font-semibold tracking-tight sm:text-xl">
                <SignedAmount value={amount || 0}/>
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </Card>
  );
}
