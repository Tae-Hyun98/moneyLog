import { Title } from "@/components/layout/title";
import { Trend } from "@/components/statistics/trend";
import { Breakdown } from "@/components/statistics/breakdown";
import { expense, trend, won } from "@/lib/demo";
import { Card } from "@/components/ui/card";

export default function Statistics() {
  return <>
    <Title title="소비 통계"/>
    <Trend/>
    <section className="grid gap-5 lg:grid-cols-2">
      <Breakdown/>
      <Card><h2>월별 지출 합계</h2>
        <p className="hint my-3">12월 누적 지출 {won(expense)}</p>
        {trend.slice().reverse().map(t => <div key={t.month} className="flex justify-between border-t py-2">{t.month}<strong>{won(t.amount)}</strong></div>)}
      </Card>
    </section>
  </>;
}
