"use client";

import { useId, useRef, useState } from "react";
import { Pencil, X } from "lucide-react";
import { usageLabel, won } from "@/lib/money";
import { BudgetEditor } from "./editor";
import { useBudget } from "./use-budget";

export function BudgetPanel({ today, month, currentMonth = month, spent }: { today?: string; month: string; currentMonth?: string; spent?: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [session, setSession] = useState(0);
  const [message, setMessage] = useState("");
  const { amount: base, status } = useBudget("default");
  const { amount: override } = useBudget(month);
  const budget = override ?? base;
  const title = Number(month.slice(-2)) + "월 예산";

  if (status === "error") {
    return <p role="alert" className="text-expense">계정 예산을 불러오지 못했습니다. 새로고침해 주세요.</p>;
  }
  if (base === undefined || override === undefined) {
    return <p className="hint py-4" role="status">예산을 불러오는 중입니다.</p>;
  }

  const usage = spent !== undefined && budget ? spent / budget * 100 : 0;
  const remaining = (budget ?? 0) - (spent ?? 0);
  const tone = usage >= 100 ? "text-expense" : usage >= 80 ? "text-orange-700 dark:text-orange-400" : "text-primary";
  const summary = spent !== undefined && budget !== null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>{summary ? (remaining < 0 ? "초과 지출" : "남은 예산") : title}</h2>
        <button type="button" aria-haspopup="dialog" className={budget ? "text-link py-1" : "action"}
          onClick={() => dialog.current?.showModal()}>
          {budget ? <span className="inline-flex items-center gap-2"><Pencil size={15}/>예산 수정</span> : "예산 설정하기"}
        </button>
      </div>
      {!budget ? (
        <p className="hint mt-3">예산을 설정하면 남은 금액과 사용률을 확인할 수 있어요.</p>
      ) : summary ? (
        <>
          <strong className={`mt-2 mb-4 block break-all text-[32px] leading-tight tracking-tight sm:text-[38px] ${remaining <= 0 ? "text-expense" : ""}`}>
            {Math.abs(remaining).toLocaleString("ko-KR")}<span className="ml-1 text-[0.6em]">원</span>
          </strong>
          <div className="hint flex flex-wrap justify-between gap-1">
            <b className={tone}>{usageLabel(spent, budget)} 사용{remaining === 0 && " · 전액 사용"}</b>
            <span>{title} {won(budget)}</span>
          </div>
          <div aria-hidden="true" className={`my-2 h-3 overflow-hidden rounded-full bg-border ${tone}`}>
            <div className="h-full rounded-full bg-current" style={{ width: Math.min(usage, 100) + "%" }}/>
          </div>
          <div className="hint flex flex-wrap justify-between gap-1">
            <span>지출 {won(spent)}</span>
            {today && month === currentMonth && <span>{Number(month.slice(-2))}월 {Number(today.slice(-2))}일 기준</span>}
          </div>
        </>
      ) : (
        <div className="mt-3 space-y-1">
          <p className="text-2xl font-semibold">{won(budget)}</p>
          <p className="hint">매월 기본 예산 {base ? won(base) : "미설정"}{override ? " · 이번 달 별도 적용" : ""}</p>
        </div>
      )}
      {status === "local" && <p className="hint mt-3">예산 테이블 연결 전까지 이 브라우저에만 저장됩니다.</p>}
      {message && <p className="hint mt-3" role="status">{message}</p>}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border bg-card text-foreground shadow-xl backdrop:bg-black/50"
        onClose={() => setSession(previous => previous + 1)}
      >
        <div className="p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 id={titleId} className="text-xl">월 예산 설정</h2>
            <button type="button" className="icon -mr-2" aria-label="예산 설정 닫기"
              onClick={() => dialog.current?.close()}>
              <X size={20}/>
            </button>
          </div>
          <BudgetEditor key={session} month={month} currentMonth={currentMonth} custom={override !== null || month !== currentMonth}
            close={notice => {
              setMessage(notice ?? "");
              dialog.current?.close();
            }}/>
        </div>
      </dialog>
    </div>
  );
}
