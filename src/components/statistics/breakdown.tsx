import { won } from "@/lib/money";
import type { Totals } from "@/lib/ledger";
import { Card } from "@/components/ui/card";

export function Breakdown({ breakdown, expense }: Pick<Totals, "breakdown" | "expense">) {
  return (
    <Card>
      <h2>카테고리별 지출</h2>
      {!expense && <p className="hint py-12 text-center">조회한 달에 지출이 없습니다.</p>}
      <ul className="mt-6 flex flex-col gap-4 pb-2">
        {breakdown.map(({ category, amount }) => {
          const ratio = expense ? amount / expense * 100 : 0;
          return (
            <li key={category}>
              <div className="mb-2 flex items-baseline gap-2">
                <span className="font-medium">{category}</span>
                <span className="text-xs text-muted-foreground">{Math.round(ratio)}%</span>
                <span className="ml-auto break-all font-semibold">{won(amount)}</span>
              </div>
              <div className="h-1.5 rounded-full bg-border">
                <div className="h-full rounded-full bg-primary" style={{ width: ratio + "%" }}/>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
