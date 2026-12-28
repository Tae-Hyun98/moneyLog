import { won } from "@/lib/money";
import type { Totals } from "@/lib/ledger";

export function Trend({ today, months }: { today: string; months: Totals["months"] }) {
  const peak = Math.max(1, ...months.map(point => point.amount));

  return (
    <section className="surface h-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>월별 지출 비교</h2>
        <time dateTime={months[0].key} className="text-sm text-muted-foreground">
          {months[0].key === today.slice(0, 7) ? "오늘(" + today.replaceAll("-", ".") + ")" : months[0].key.replace("-", ".")} 기준
        </time>
      </div>
      <ol className="mt-5 grid gap-3" aria-label="최근 6개월 지출 합계">
        {months.map(({ month, amount }, index) => (
          <li key={month} className={`group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-2 py-1.5 ${index === 0 ? "font-bold text-primary" : "font-medium"}`}>
            <span>{month}</span>
            <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-hover">
              <div
                className={`h-full rounded-full ${index === 0 ? "bg-primary" : "bg-muted-foreground/80 group-hover:bg-muted-foreground"}`}
                style={{ width: (amount / peak) * 100 + "%" }}
              />
            </div>
            <span className="min-w-[6rem] break-all text-right">{won(amount)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
