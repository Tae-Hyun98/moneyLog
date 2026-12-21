import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { DashboardMetrics } from "@/lib/dashboard";
import { usageLabel, won } from "@/lib/money";

export function Outlook({ metrics, budget }: { metrics: DashboardMetrics; budget: number | null }) {
  const { daily, remainingDays, available, forecast, reserved, currentSpend, previousSpend, cutoff } = metrics;
  const delta = currentSpend - previousSpend;
  const excess = budget === null ? null : forecast - budget;
  return <>
    <dl className="mt-5 grid gap-4 rounded-xl bg-background p-4 sm:grid-cols-3 sm:gap-0 sm:divide-x">
      <div className="min-w-0 sm:pr-4">
        <dt className="font-medium">하루 사용 가능 금액</dt>
        <dd className="mt-1 break-all text-2xl font-bold text-primary">{daily === null ? "—" : won(daily)}</dd>
        <dd className="hint mt-1">{daily === null ? "월 예산을 설정해 주세요" :
          available !== null && available < 0 ? `고정비 포함 ${won(-available)} 부족` :
          `오늘 포함 ${remainingDays}일 · 미등록 고정비 ${won(reserved)}`}</dd>
      </div>
      <div className="min-w-0 sm:px-4">
        <dt className="font-medium">월말 예상 지출</dt>
        <dd className="mt-1 break-all text-2xl font-bold">{won(forecast)}</dd>
        <dd className={`mt-1 ${excess !== null && excess > 0 ? "font-medium text-expense" : "hint"}`}>
          {excess === null ? "예산 미설정" : excess === 0 ? "예산 전액 사용 예상" :
            won(Math.abs(excess)) + (excess > 0 ? " 초과 예상" : " 남을 예정")}
        </dd>
      </div>
      <div className="min-w-0 sm:pl-4">
        <dt className="font-medium">지난달 같은 기간 대비</dt>
        <dd className={`mt-1 break-all text-xl font-bold ${delta > 0 ? "text-expense" : delta < 0 ? "text-income" : ""}`}>
          {delta === 0 ? "변동 없음" : won(Math.abs(delta)) + (delta > 0 ? " 증가" : " 감소")}
        </dd>
        <dd className="hint mt-1">1~{cutoff}일 · {previousSpend ? usageLabel(Math.abs(delta), previousSpend) + (delta > 0 ? " 증가" : delta < 0 ? " 감소" : "") : "지난달 지출 없음"}</dd>
      </div>
    </dl>
    <details className="hint mt-3 text-xs">
      <summary className="cursor-pointer">예상 금액 계산 기준</summary>
      <p className="mt-2 leading-relaxed">월 예산에서 이번 달 등록 지출과 아직 거래에 없는 고정비를 빼고 오늘부터 말일까지 나눕니다.
        월말 예상 지출은 오늘까지 하루 평균 변동비가 유지된다고 가정하며, 미리 등록한 미래 지출도 반영합니다.</p>
    </details>
  </>;
}

export function Schedule({ metrics }: { metrics: DashboardMetrics }) {
  const { bills, day, reserved } = metrics;
  return <Card className="min-w-0">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2>이번 달 고정비</h2>
      <Link className="text-link text-[13px]" href="/plan">고정비 관리</Link>
    </div>
    {!bills.length ? <div className="flex flex-col items-center gap-3 py-9 text-center">
      <CalendarDays className="text-muted-foreground" aria-hidden/>
      <p className="hint">결제일을 등록하면 이번 달 일정을 확인할 수 있어요.</p>
      <Link href="/plan" className="text-link">고정비 추가</Link>
    </div> : <>
      <p className="hint mt-2">거래에 없는 고정비 <strong className="text-foreground">{won(reserved)}</strong></p>
      <ul className="mt-3 max-h-72 divide-y overflow-y-auto">
        {bills.map(({ title, due, amount, match }, index) => {
          const date = match ? Number(match.date.slice(-2)) : due;
          const status = match && date ? (date > day ? "미리 등록" : "거래 반영") :
            !date ? "일자 미정" : date < day ? "결제 확인 필요" : date === day ? "오늘 결제 예정" : `D-${date - day}`;
          return <li key={index} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div className="min-w-0">
              <p className="break-all font-medium">{title}</p>
              <p className={`mt-1 text-xs ${match || !date ? "text-muted-foreground" : date < day ? "text-expense" : "text-primary"}`}>
                {date ? date + "일 · " : ""}{status}
              </p>
            </div>
            <span className="break-all font-semibold text-expense">{won(amount)}</span>
          </li>;
        })}
      </ul>
      <p className="hint mt-3 text-xs">이번 달 거래명과 금액이 같은 지출을 한 건씩 연결합니다.</p>
    </>}
  </Card>;
}
