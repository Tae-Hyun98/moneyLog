import { Card } from "@/components/ui/card";
import { calculatePlan, type MonthlyPlan } from "@/lib/monthly-plan";
import { won } from "@/lib/money";

export function PlanResult({ plan }: { plan: MonthlyPlan }) {
  const { pension, health, care, employment, insurance, deductions, net, fixed, remaining } = calculatePlan(plan);
  const missing = [plan.income_tax === null && "소득세", plan.local_tax === null && "지방소득세"].filter(Boolean);
  const salary = plan.gross > 0;
  const premiums = [
    ["국민연금", pension], ["건강보험", health], ["장기요양보험", care],
    ["고용보험", employment], ["산재보험 (사업주 부담)", 0],
  ] as const;
  return <Card className="min-w-0 space-y-4 rounded-3xl border-0 bg-accent">
    <div aria-live="polite">
      <h2>예상 실수령액</h2>
      <p className="mt-2 break-all text-3xl font-bold tracking-tight">{salary ? won(net) : "급여 미입력"}</p>
      {salary && missing.length > 0 && <p className="mt-2 text-sm text-orange-700 dark:text-orange-400">
        {missing.join("·")} 미반영
      </p>}
    </div>
    {salary && <dl className="space-y-3 border-y border-foreground/10 py-4">
      <div className="flex flex-wrap justify-between gap-2">
        <dt>월 고정비</dt><dd className="font-semibold text-expense">{won(-fixed || 0)}</dd>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
        <dt>{salary && remaining < 0 ? "고정비 부족액" : "고정비 제외 후"}</dt>
        <dd className={`break-all text-xl ${remaining < 0 && salary ? "text-expense" : "text-primary"}`}>
          {salary ? won(Math.abs(remaining)) : "—"}
        </dd>
      </div>
    </dl>}
    {salary && <details>
      <summary className="cursor-pointer py-2 font-semibold">월 공제 내역 · {won(deductions)}</summary>
      <dl className="mt-3 space-y-2">
        {premiums.map(([name, amount]) => <div key={name} className="flex flex-wrap justify-between gap-1">
          <dt className="text-muted-foreground">{name}</dt><dd>{won(amount)}</dd>
        </div>)}
        <div className="flex flex-wrap justify-between gap-1"><dt>보험료 합계</dt><dd>{won(insurance)}</dd></div>
        <div className="flex flex-wrap justify-between gap-1"><dt>입력한 세금·기타</dt><dd>{won(deductions - insurance)}</dd></div>
        <div className="flex flex-wrap justify-between gap-1 border-t pt-3 font-semibold">
          <dt>총 공제액</dt><dd className="text-expense">{won(-deductions || 0)}</dd>
        </div>
      </dl>
    </details>}
    <details className="hint">
      <summary className="cursor-pointer">2026년 하반기 직장인 계산 기준</summary>
      <p className="mt-2 leading-relaxed">세전 월급에서 비과세액을 뺀 금액으로 국민연금 4.75%, 건강보험 3.595%, 고용보험 0.9%를 추정합니다. 장기요양보험은 건강보험료의 약 13.14%입니다.</p>
      <p className="mt-2">국민연금과 건강보험의 상·하한을 적용하고 보험료별 10원 미만은 버립니다. 실제 신고 보수, 가입 조건, 정산에 따라 명세서와 다를 수 있습니다.</p>
    </details>
  </Card>;
}
