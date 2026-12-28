import { useBudget } from "@/components/budget/use-budget";
import { PaymentDialog, type PaymentProps } from "./payment-dialog";
import Link from "next/link";
import { TransactionTrigger } from "@/components/transactions/trigger";
import { useId, useRef } from "react";
import { CalendarDays, CircleHelp, X } from "lucide-react";
import type { DashboardMetrics } from "@/lib/dashboard";
import { usageLabel, won } from "@/lib/money";

export function Outlook({ metrics, budget }: { metrics: DashboardMetrics; budget: number | null }) {
  const { daily, remainingDays, available, forecast, reserved, currentSpend, previousSpend, cutoff } = metrics;
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const delta = currentSpend - previousSpend;
  const excess = budget === null ? null : forecast - budget;
  return <div className={daily === null ? "" : "@container rounded-xl bg-accent/60 px-4 py-3"}>
    <div className="flex flex-wrap items-center justify-between gap-x-3">
      {daily !== null && <div>
        <h2 className="text-[15px] font-semibold">월 예산 기준 하루 권장액</h2>
        <p className="mt-1 break-all text-[min(8cqi,24px)] font-bold tracking-tight text-primary">{won(daily)}</p>
      </div>}
      <button type="button" className="text-link inline-flex min-h-11 items-center gap-1.5 text-sm"
        aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <CircleHelp size={16} aria-hidden/>{daily === null ? "월말 예상 지출 보기" : "계산 방법"}
      </button>
    </div>
    {daily !== null && <p className="hint mt-1 wrap-anywhere">
      오늘부터 {remainingDays}일{available !== null && available < 0
        ? <span className="font-medium text-expense"> · {reserved ? "고정비 포함 " : ""}{won(-available)} 부족</span>
        : reserved > 0 ? ` · 고정비 ${won(reserved)} 제외` : ""}
    </p>}
    <dialog ref={dialog} aria-labelledby={titleId}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border bg-card p-5 text-foreground shadow-xl backdrop:bg-black/50 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 id={titleId} className="text-xl">{daily === null ? "월말 예상 지출" : "하루 권장액 계산 방법"}</h2>
        <button type="button" className="icon -mr-2 shrink-0" aria-label="계산 방법 닫기" onClick={() => dialog.current?.close()}>
          <X size={20}/>
        </button>
      </div>
      {daily !== null && <div className="mt-4 rounded-xl bg-background p-4">
        <p className="hint leading-relaxed">월 예산에서 등록한 지출과 미등록 고정비를 뺀 금액을 오늘부터 말일까지 남은 일수로 나눕니다.</p>
        <p className="mt-2 break-words font-semibold text-primary">{daily === null || available === null ? "월 예산을 설정해 주세요" :
          available < 0 ? `${won(-available)} 부족 · 하루 권장액 0원` :
          `${won(available)} ÷ ${remainingDays}일 = 하루 ${won(daily)}`}</p>
      </div>}
      <dl className="my-5 grid gap-4">
        <div>
          <dt className={daily === null ? "sr-only" : "font-medium"}>월말 예상 지출</dt>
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

export function Schedule({ metrics, today, save, expense }: { metrics: DashboardMetrics; expense: number } & Pick<PaymentProps, "today" | "save">) {
  const { bills, day, reserved } = metrics;
  const base = useBudget("default");
  const monthly = useBudget(today.slice(0, 7));
  const budget = monthly.amount ?? base.amount;
  const remaining = budget ? budget - expense - reserved : null;
  const pending = bills.filter(bill => !bill.match);
  const recorded = bills.filter(bill => bill.match);
  return <div className="space-y-6">
    <section className="space-y-2 rounded-3xl bg-accent p-5 sm:p-7">
      <h2 className="text-base">{Number(today.slice(5, 7))}월에 나갈 돈</h2>
      <p className="break-all text-3xl font-bold">{won(reserved)}</p>
      {remaining !== null && base.status !== "error"
        ? <p className="flex flex-wrap items-center justify-between gap-2 border-t border-foreground/10 pt-4">
          {remaining < 0 ? "예정 지출 포함 부족액" : "빼고 남은 월 생활비"}
          <strong className={remaining < 0 ? "break-all text-expense" : "break-all text-primary"}>{won(Math.abs(remaining))}</strong>
        </p>
        : <Link href="/manage" className="text-link">월 예산 정하기</Link>}
    </section>
    <section className="surface">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2>결제 일정 <span className="hint ml-1 font-normal">예정 {pending.length}건</span></h2>
      <Link className="text-link text-sm" href="/plan">추가 · 수정</Link>
    </div>
    {!bills.length ? <div className="flex flex-col items-center gap-3 py-9 text-center">
      <CalendarDays className="text-muted-foreground" aria-hidden/>
      <p className="hint">매달 나가는 비용이나 이번 달에 한 번 쓸 돈을 추가해 보세요.</p>
      <Link href="/plan" className="text-link">일정 추가</Link>
    </div> : <>
      <ul className="mt-2 divide-y">
        {pending.map(bill => {
          const { title, due: date, amount } = bill;
          const status = !date ? "일자 미정" : date < day ? "결제일 지남" : date === day ? "오늘 결제 예정" : `D-${date - day}`;
          return <li key={bill.id} className="flex flex-wrap items-center gap-3 py-4">
            <span className="grid size-10 place-items-center rounded-xl bg-background text-sm font-semibold text-muted-foreground">{date ? date + "일" : "미정"}</span>
            <div className="min-w-0 flex-1">
              <p className="break-all font-medium">{title}</p>
              <p className={`mt-1 text-sm ${!date ? "text-muted-foreground" : date < day ? "text-expense" : "text-primary"}`}>
                {bill.month ? '한 번만' : '매달'} · {status}
              </p>
            </div>
            <div className="grid max-w-[46%] justify-items-end gap-2">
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
              {bill.amount !== bill.match.amount && <p>계획보다 {won(Math.abs(bill.amount - bill.match.amount))} {bill.amount > bill.match.amount ? "더" : "덜"} 썼어요</p>}
            </div>
            <TransactionTrigger className="text-link py-2" target={{ id: bill.match.id }}>거래 보기</TransactionTrigger>
            {bill.id && bill.match.fixed_expense_id === bill.id && <PaymentDialog bill={bill} today={today} save={save}/>}
          </div>
        ))}
      </details>}

    </>}
    </section>
  </div>;
}
