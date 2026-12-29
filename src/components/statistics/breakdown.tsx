import { won } from "@/lib/money";
import type { Totals } from "@/lib/ledger";
import Link from "next/link";
import { monthLink } from "@/lib/calendar";

export function Breakdown({ breakdown, expense, month }: Pick<Totals, "breakdown" | "expense"> & { month: string }) {
  return (
    <section className="surface h-full">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2>카테고리별 지출</h2>
        <span className="break-all font-semibold">총 {won(expense)}</span>
      </div>
      {!expense && <p className="hint py-12 text-center">조회한 달에 지출이 없습니다.</p>}
      <ul className="mt-6 flex flex-col gap-4 pb-2">
        {breakdown.map(({ category, amount }) => {
          const ratio = expense ? amount / expense * 100 : 0;
          return (
            <li key={category}>
              <Link prefetch={false} className="block min-h-11 rounded-xl hover:text-primary" aria-label={category + " " + won(amount) + " 내역"}
                href={monthLink("/transactions", month) + "&view=month&type=expense&category=" + encodeURIComponent(category)}>
              <div className="mb-2 flex items-baseline gap-2">
                <span className="font-medium">{category}</span>
                <span className="text-sm text-muted-foreground">{Math.round(ratio)}%</span>
                <span className="ml-auto break-all font-semibold">{won(amount)}</span>
              </div>
              <div className="h-2 rounded-full bg-border">
                <div className="h-full rounded-full bg-primary" style={{ width: ratio + "%" }}/>
              </div>
              </Link>
            </li>
          );
        })}
      </ul>
      {!!expense && <p className="hint mt-3">항목을 누르면 해당 지출 내역을 볼 수 있어요.</p>}
    </section>
  );
}
