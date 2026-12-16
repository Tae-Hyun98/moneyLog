import { Title } from "@/components/layout/title";
import { Trend } from "@/components/statistics/trend";
import { Breakdown } from "@/components/statistics/breakdown";
import { getToday } from "@/lib/today";

export default async function Statistics() {
  const today = await getToday();
  return <>
    <Title title="소비 통계"/>
    <section className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
      <Trend today={today}/>
      <Breakdown/>
    </section>
  </>;
}
