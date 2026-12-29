"use client";

import { useId, useRef, useState } from "react";
import { CalendarRange, Pencil, X } from "lucide-react";
import { usageLabel, won } from "@/lib/money";
import { BudgetEditor } from "./editor";
import { useBudget } from "./use-budget";
import { LoadingStatus } from "@/components/ui/loading";

export function BudgetPanel({ month, currentMonth = month, spent, menu = false }: { menu?: boolean; month: string; currentMonth?: string; spent?: number }) {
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
    if (menu) return <button className="menu-row" disabled aria-busy="true">
      <span><CalendarRange/></span>월 예산
      <span className="h-4 w-20 rounded bg-foreground/10 motion-safe:animate-pulse"><span className="sr-only">금액 조회 중</span></span>
    </button>;
    return <LoadingStatus label="예산을 불러오는 중이에요"/>;
  }

  const usage = spent !== undefined && budget ? spent / budget * 100 : 0;
  const remaining = (budget ?? 0) - (spent ?? 0);
  const tone = usage >= 100 ? "text-expense" : usage >= 80 ? "text-orange-700 dark:text-orange-400" : "text-primary";
  const summary = spent !== undefined && budget !== null;

  return (
    <div className="@container">
      {menu ? <button className="menu-row" type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <span><CalendarRange/></span>월 예산<span className="max-w-[55%] break-all text-right text-sm">{budget ? won(budget) : "설정하기"}</span>
      </button> : <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>{summary ? (remaining < 0 ? "초과 지출" : "남은 월 예산") : title}</h2>
        <button type="button" aria-haspopup="dialog" className={budget ? "text-link min-h-11 text-sm" : "action"}
          onClick={() => dialog.current?.showModal()}>
          {budget ? <span className="inline-flex items-center gap-2"><Pencil size={15}/>예산 수정</span> : "예산 설정하기"}
        </button>
      </div>
      {!budget ? (
        <p className="hint mt-3">{spent !== undefined && month === currentMonth ? "월 예산을 정하면 오늘 쓸 수 있는 돈을 계산해요." : "예산을 정하면 남은 금액을 확인할 수 있어요."}</p>
      ) : summary ? (
        <>
          <strong className={`mt-2 mb-4 block break-all leading-tight tracking-tight ${Math.abs(remaining) >= 1e12 ? "text-[clamp(18px,8cqi,38px)]" : "text-[clamp(22px,10cqi,38px)]"} ${remaining <= 0 ? "text-expense" : ""}`}>
            {Math.abs(remaining).toLocaleString("ko-KR")}<span className="ml-1 text-[0.6em]">원</span>
          </strong>
          <div aria-hidden="true" className={`mb-2 h-2.5 overflow-hidden rounded-full bg-border ${tone}`}>
            <div className="h-full rounded-full bg-current" style={{ width: Math.min(usage, 100) + "%" }}/>
          </div>
          <div className="hint flex flex-wrap justify-between gap-1">
            <span className="break-all">{title} {won(budget)}</span>
            <b className={`break-all ${tone}`}>{usageLabel(spent, budget)} 사용</b>
          </div>
        </>
      ) : (
        <div className="mt-3 space-y-1">
          <p className="break-all text-[min(8cqi,24px)] font-semibold">{won(budget)}</p>
          <p className="hint wrap-anywhere">매월 기본 예산 {base ? won(base) : "미설정"}{override ? " · 이번 달 별도 적용" : ""}</p>
        </div>
      )}
      </>}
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
