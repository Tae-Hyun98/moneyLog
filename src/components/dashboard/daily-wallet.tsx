"use client";
import { LoadingDots } from "@/components/ui/loading";
import { dailyWallet, type DashboardMetrics } from "@/lib/dashboard";
import Image from "next/image";
import { CircleHelp, Wallet, X } from "lucide-react";
import { useRef, useState } from "react";
import { usePreferences } from "@/components/layout/preferences";
import { AmountInput } from "@/components/ui/amount-input";
import { won } from "@/lib/money";

export function Meter({ spent, budget }: { spent: number; budget: number }) {
  const used = budget > 0 ? spent / budget * 100 : spent ? 100 : 0;
  return <div className="my-3 h-2.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden>
    <div style={{ width: Math.min(used, 100) + "%" }}
      className={"h-full rounded-full " + (used >= 100 ? "bg-expense" : used >= 80 ? "bg-orange-500" : "bg-primary")}/>
  </div>;
}

function DailyForm({ done }: { done: () => void }) {
  const { daily, save } = usePreferences();
  const [amount, setAmount] = useState<number | null>(daily);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return <form className="space-y-4" onSubmit={async event => {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    const message = await save("daily", amount);
    setPending(false);
    if (message) setError(message);
    else done();
  }}>
    <div>
      <h2 className="text-2xl">하루 한도</h2>
      <p className="hint mt-2">월 예산으로 하루 한도를 자동 계산해요. 더 아끼고 싶다면 최대 금액을 정하세요. 월 예산이 없으면 이 금액만 적용돼요.</p>
    </div>
    <label className="relative">
      <span className="sr-only">하루 한도</span>
      <AmountInput aria-label="하루 한도" className="h-16 rounded-2xl border-0 bg-accent pr-11 text-right text-2xl font-bold md:text-2xl"
        maxLength={15} value={amount?.toLocaleString("ko-KR") ?? ""} placeholder="0"
        onChange={e => {
          const digits = e.target.value.replaceAll(",", "");
          if (/^\d{0,12}$/.test(digits)) setAmount(Number(digits) || null);
        }}/>
      <span aria-hidden className="absolute right-5 top-1/2 -translate-y-1/2 text-lg">원</span>
    </label>
    <div className="flex gap-2">
      {[2, 3, 5].map(n => <button key={n} type="button" aria-pressed={amount === n * 10000} onClick={() => setAmount(n * 10000)}
        className="min-h-11 flex-1 rounded-xl border font-semibold hover:bg-hover aria-pressed:border-primary aria-pressed:text-primary">{n}만원</button>)}
    </div>
    <button type="button" className="text-link" onClick={() => setAmount(null)}>자동 계산으로 되돌리기</button>
    {error && <p role="alert" className="text-expense">{error}</p>}
    <button className="action min-h-13 w-full text-base" disabled={pending}>{pending ? "저장 중…" : amount ? "한도 저장하기" : "자동 계산 사용하기"}</button>
  </form>;
}

export function DailyButton() {
  const { daily, ready } = usePreferences();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" aria-haspopup="dialog" onClick={() => { setOpen(true); dialog.current?.showModal(); }}
      className="menu-row">
      <span><Wallet/></span>하루 한도<span className="max-w-[52%] break-all text-sm">{!ready ? <LoadingDots/> : daily ? won(daily) + " 이내" : "자동 계산"}</span>
    </button>
    <dialog ref={dialog} className="sheet" aria-label="하루 한도 설정" onClose={() => setOpen(false)}>
      <button className="icon absolute top-2 right-2" aria-label="닫기" onClick={() => dialog.current?.close()}><X size={20}/></button>
      {open && <DailyForm done={() => dialog.current?.close()}/>}
    </dialog>
  </>;
}

export function DailyWallet({ metrics, start }: { metrics: DashboardMetrics; start: () => void }) {
  const { daily } = usePreferences();
  const dialog = useRef<HTMLDialogElement>(null);
  const { todaySpent, available, remainingDays } = metrics;
  const { cap, left, automatic } = dailyWallet(metrics, daily);
  if (cap === null || left === null) return <section className="rounded-3xl bg-accent p-6">
    <h2>오늘 얼마까지 써도 될까요?</h2>
    <button className="text-link mt-3" onClick={start}>월 예산 정하기 →</button>
  </section>;
  return <section className="@container rounded-[24px] bg-linear-to-br from-accent to-[#dceaff] p-5 sm:p-7 dark:to-[#10203a]">
    <button className="flex w-full items-center justify-between gap-2 text-left" aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}>
      <span className={left < 0 ? "min-w-0 text-expense" : "min-w-0"}>
        <span className="flex items-center gap-1 font-semibold">{left < 0 ? "오늘 한도 초과" : "오늘 더 쓸 수 있는 돈"}<CircleHelp size={16}/></span>
        <strong className="mt-1 block break-all text-[min(12cqi,44px)] leading-tight tracking-[-0.045em]">
          {Math.abs(left).toLocaleString("ko-KR")}<span className="ml-1 text-[.64em]">원</span>
        </strong>
      </span>
      <span className="sr-only">계산 방법</span>
      <Image src="/wallet.svg" alt="" width={100} height={90} className="h-auto w-[26%] max-w-24"/>
    </button>
    <div className="mt-5"><Meter spent={todaySpent} budget={cap}/></div>
    <div className="flex flex-wrap justify-between gap-1 text-sm sm:text-base">
      <span className="break-all">오늘 <b>{won(todaySpent)}</b> 썼어요</span>
      <span className="break-all text-muted-foreground">한도 {won(cap)}</span>
    </div>
    <dialog ref={dialog} className="sheet" aria-label="하루 한도 계산 방법">
      <div className="flex items-center justify-between"><h2>하루 한도 계산 방법</h2>
        <button className="icon" aria-label="닫기" onClick={() => dialog.current?.close()}><X/></button></div>
      {available !== null && automatic !== null && <>
        <p>월 예산에서 어제까지 쓴 생활비와 이번 달 고정지출을 빼고, 오늘부터 남은 일수로 나눠요.</p>
        <p className="rounded-xl bg-accent p-4 font-bold">{won(available + todaySpent)} ÷ {remainingDays}일 → 하루 {won(automatic)}</p>
      </>}
      {daily && <p>직접 정한 한도 {won(daily)} 이내로 사용해요.</p>}
      <p>하루 한도 {won(cap)}에서 오늘 지출한 금액({won(todaySpent)})을 빼면 <b>{won(Math.abs(left))} {left < 0 ? "초과예요" : "남아요"}.</b></p>
      <p className="hint">월 고정지출은 결제해도 생활비에서 한 번 더 빼지 않아요. 하루 한도는 설정에서 바꿀 수 있어요.</p>
    </dialog>
  </section>;
}
