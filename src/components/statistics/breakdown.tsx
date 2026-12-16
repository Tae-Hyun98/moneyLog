import { categories, expense, won } from "@/lib/demo";
import { Card } from "@/components/ui/card";

export function Breakdown() {
  return <Card>
    <h2>카테고리별 지출</h2>
    <div className="mt-6 space-y-5">
      {categories.map(({ category, amount },i) => {
        const ratio = expense ? Math.round(amount / expense * 100) : 0;
        return <div key={category}>
          <div className="mb-2 flex justify-between gap-2 font-semibold">
            <span>{category} <small className="text-muted-foreground">{ratio}%</small></span>{won(amount)}
          </div>
          <div className="h-2 rounded-full bg-background">
            <div className="h-full rounded-full" style={{width:ratio+"%",background:["#3576f6","#8164ef","#20b8aa","#ffae45"][i]}}/>
          </div>
        </div>;
      })}
    </div>
  </Card>;
}
