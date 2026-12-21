import { PaymentDialog, type PaymentProps } from "./payment-dialog";
import Link from "next/link";
import { useId, useRef } from "react";
import { CalendarDays, CircleHelp, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { DashboardMetrics } from "@/lib/dashboard";
import { usageLabel, won } from "@/lib/money";

export function Outlook({ metrics, budget }: { metrics: DashboardMetrics; budget: number | null }) {
  const { daily, remainingDays, available, forecast, reserved, currentSpend, previousSpend, cutoff } = metrics;
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const delta = currentSpend - previousSpend;
  const excess = budget === null ? null : forecast - budget;
  return <div className="min-w-0 rounded-xl bg-background p-4 lg:rounded-none lg:border-l lg:bg-transparent lg:py-0 lg:pl-10 lg:pr-0">
    <div className="flex min-h-8 flex-wrap items-center justify-between gap-1">
      <h2>하루 사용 가능액</h2>
      <span className="hint">{remainingDays}일 남음</span>
    </div>
    <p className="mt-2 mb-4 break-all text-[26px] leading-tight font-bold tracking-tight text-primary sm:text-[38px]">
      {daily === null ? "—" : <>{daily.toLocaleString("ko-KR")}<span className="ml-1 text-[0.6em]">원</span></>}
    </p>
    <p className="hint">{daily === null ? "월 예산을 설정해 주세요" :
      available !== null && available < 0 ? `고정비 포함 ${won(-available)} 부족` : `남은 고정비 ${won(reserved)} 제외`}</p>
    <button type="button" className="text-link mt-1 inline-flex items-center gap-1.5 py-2 text-sm"
      aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      <CircleHelp size={16} aria-hidden/>계산 방법
    </button>
    <dialog ref={dialog} aria-labelledby={titleId}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border bg-card p-5 text-foreground shadow-xl backdrop:bg-black/50 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 id={titleId} className="text-xl">하루 사용 가능액 계산 방법</h2>
        <button type="button" className="icon -mr-2 shrink-0" aria-label="계산 방법 닫기" onClick={() => dialog.current?.close()}>
          <X size={20}/>
        </button>
      </div>
      <div className="mt-4 rounded-xl bg-background p-4">
        <p className="hint leading-relaxed">월 예산에서 등록한 지출과 미등록 고정비를 뺀 금액을 오늘부터 말일까지 남은 일수로 나눕니다.</p>
        <p className="mt-2 break-words font-semibold text-primary">{daily === null || available === null ? "월 예산을 설정해 주세요" :
          available < 0 ? `${won(-available)} 부족 · 하루 사용 가능액 0원` :
          `${won(available)} ÷ ${remainingDays}일 = 하루 ${won(daily)}`}</p>
      </div>
      <dl className="my-5 grid gap-4">
        <div>
          <dt className="font-medium">월말 예상 지출</dt>
          <dd className="mt-1 break-all text-2xl font-bold">{won(forecast)}</dd>
          <dd className={`mt-1 ${excess !== null && excess > 0 ? "font-medium text-expense" : "hint"}`}>
            {excess === null ? "예산 미설정" : excess === 0 ? "예산 전액 사용 예상" :
              won(Math.abs(excess)) + (excess > 0 ? " 초과 예상" : " 남을 예정")}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="font-medium">지난달 같은 기간 대비</dt>
          <dd className={`mt-1 break-all text-xl font-bold ${delta > 0 ? "text-expense" : delta < 0 ? "text-income" : ""}`}>
            {delta === 0 ? "변동 없음" : won(Math.abs(delta)) + (delta > 0 ? " 증가" : " 감소")}
          </dd>
          <dd className="hint mt-1">1~{cutoff}일 · {previousSpend ? usageLabel(Math.abs(delta), previousSpend) + (delta > 0 ? " 증가" : delta < 0 ? " 감소" : "") : "지난달 지출 없음"}</dd>
        </div>
      </dl>
      <p className="hint border-t pt-4 leading-relaxed">월말 예상 지출은 오늘까지의 하루 평균 변동비가 유지된다고 가정하며, 미리 등록한 미래 지출도 반영합니다.</p>
    </dialog>
  </div>;
}

export function Schedule({ metrics, today, save }: { metrics: DashboardMetrics } & Pick<PaymentProps, "today" | "save">) {
  const { bills, day, reserved } = metrics;
  const pending = bills.filter(bill => !bill.match);
  const recorded = bills.filter(bill => bill.match);
  return <Card className="min-w-0 rounded-2xl">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2>남은 고정비</h2>
      <Link className="text-link text-sm" href="/plan">관리 ›</Link>
    </div>
    {!bills.length ? <div className="flex flex-col items-center gap-3 py-9 text-center">
      <CalendarDays className="text-muted-foreground" aria-hidden/>
      <p className="hint">결제일을 등록하면 이번 달 일정을 확인할 수 있어요.</p>
      <Link href="/plan" className="text-link">고정비 추가</Link>
    </div> : <>
      <p className="hint mt-4 flex flex-wrap justify-between gap-2 rounded-xl bg-background p-4">결제 대기 {pending.length}건 <strong className="text-foreground">{won(reserved)}</strong></p>
      <ul className="mt-3 max-h-96 divide-y overflow-y-auto">
        {pending.map(bill => {
          const { title, due: date, amount } = bill;
          const status = !date ? "일자 미정" : date < day ? "결제일 지남" : date === day ? "오늘 결제 예정" : `D-${date - day}`;
          return <li key={JSON.stringify([title, bill.memo])} className="flex flex-wrap items-center gap-3 py-4">
            <span className="grid size-10 place-items-center rounded-xl bg-background text-sm font-semibold text-muted-foreground">{date ? date + "일" : "미정"}</span>
            <div className="min-w-0 flex-1">
              <p className="break-all font-medium">{title}</p>
              <p className={`mt-1 text-xs ${!date ? "text-muted-foreground" : date < day ? "text-expense" : "text-primary"}`}>
                {status}
              </p>
            </div>
            <div className="grid max-w-[46%] justify-items-end gap-1">
              <span className="break-all font-semibold">{won(Math.abs(amount))}</span>
              <PaymentDialog bill={bill} today={today} save={save}/>
            </div>
          </li>;
        })}
      </ul>
      {!!recorded.length && <details className="hint mt-3">
        <summary className="cursor-pointer py-2">결제 완료 {recorded.length}건</summary>
        {recorded.map(bill => bill.match && (
          <div key={bill.match.id} className="flex flex-wrap items-center justify-between gap-2 border-t py-3">
            <div className="min-w-0 flex-1 break-all">
              <p className="font-medium text-foreground">{bill.title}</p>
              <p>{bill.match.date.slice(5).replace("-", ".")} · {won(-bill.match.amount)}</p>
            </div>
            {bill.match.memo === bill.memo
              ? <PaymentDialog bill={bill} today={today} save={save}/>
              : <Link className="text-link py-2" href={`/transactions/${bill.match.id}/edit`}>거래 보기</Link>}
          </div>
        ))}
      </details>}

    </>}
  </Card>;
}
