import { categories, expense, won } from "@/lib/demo";
import { Card } from "@/components/ui/card";

export function Breakdown() {
  return (
    <Card>
      <h2>카테고리별 지출</h2>
      <ul className="mt-6 flex h-52 flex-col justify-between pb-2">
        {categories.map(({ category, amount }) => {
          const ratio = expense ? amount / expense * 100 : 0;
          return (
            <li key={category}>
              <div className="mb-2 flex items-baseline gap-2">
                <span className="font-medium">{category}</span>
                <span className="text-xs text-muted-foreground">{Math.round(ratio)}%</span>
                <span className="ml-auto font-semibold">{won(amount)}</span>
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
