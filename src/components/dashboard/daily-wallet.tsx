"use client";

import Image from "next/image";
import { Pencil, Wallet, X } from "lucide-react";
import { useRef, useState } from "react";
import { usePreferences } from "@/components/layout/preferences";
import { AmountInput } from "@/components/ui/amount-input";
import { won } from "@/lib/money";

export function Meter({ spent, budget }: { spent: number; budget: number }) {
  const used = budget > 0 ? spent / budget * 100 : 0;
  return <div className="my-3 h-2.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden>
    <div style={{ width: Math.min(used, 100) + "%" }}
      className={"h-full rounded-full " + (used >= 100 ? "bg-expense" : used >= 80 ? "bg-orange-500" : "bg-primary")}/>
  </div>;
}

function DailyForm({ spent, done }: { spent?: number; done?: () => void }) {
  const { daily, save } = usePreferences();
  const [amount, setAmount] = useState<number | null>(daily);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const left = (amount ?? 0) - (spent ?? 0);
  return <form className="space-y-4" onSubmit={async event => {
    event.preventDefault();
    if (!amount || pending) return;
    setPending(true);
    const message = await save("daily", amount);
    setPending(false);
    if (message) setError(message);
    else done?.();
  }}>
    <div>
      <h2 className="text-2xl">{daily ? "하루 예산 변경" : "하루에 얼마씩 쓸까요?"}</h2>
      <p className="hint mt-2">매일 새로 시작하는 생활비예요. 월 예산과 월 고정지출은 따로 관리해요.</p>
    </div>
    <label className="relative">
      <span className="sr-only">하루 예산</span>
      <AmountInput aria-label="하루 예산" className="h-16 rounded-2xl border-0 bg-accent pr-11 text-right text-2xl font-bold md:text-2xl"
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
    {spent !== undefined && <div className="grid gap-2 rounded-2xl bg-hover p-4">
      <p className="flex justify-between gap-2">오늘 쓴 생활비 <strong className="break-all">{won(spent)}</strong></p>
      <p className="flex justify-between gap-2">{left < 0 && amount ? "오늘 초과한 돈" : "오늘 남는 돈"}
        <strong className={left < 0 ? "break-all text-expense" : "break-all text-primary"}>{amount ? won(Math.abs(left)) : "—"}</strong>
      </p>
    </div>}
    {error && <p role="alert" className="text-expense">{error}</p>}
    <button className="action min-h-13 w-full text-base" disabled={!amount || pending}>{pending ? "저장 중…" : daily ? "예산 변경하기" : "하루 지갑 열기"}</button>
  </form>;
}

export function DailyButton({ spent }: { spent?: number }) {
  const { daily } = usePreferences();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" aria-haspopup="dialog" onClick={() => { setOpen(true); dialog.current?.showModal(); }}
      className={spent === undefined ? "menu-row" : "flex min-h-11 items-center gap-1 break-all font-semibold hover:text-primary"}>
      {spent === undefined ? <><span><Wallet/></span>하루 예산<span className="break-all text-sm">{daily ? won(daily) : "설정하기"}</span></>
        : <>예산 {won(daily ?? 0)} <Pencil size={14} aria-hidden/></>}
    </button>
    <dialog ref={dialog} className="sheet" aria-label="하루 예산 설정" onClose={() => setOpen(false)}>
      <button className="icon absolute top-2 right-2" aria-label="닫기" onClick={() => dialog.current?.close()}><X size={20}/></button>
      {open && <DailyForm spent={spent} done={() => dialog.current?.close()}/>}
    </dialog>
  </>;
}

export function DailyWallet({ spent }: { spent: number }) {
  const { daily, ready } = usePreferences();
  if (!ready) return <p role="status">하루 지갑을 불러오는 중입니다.</p>;
  if (!daily) return <section className="surface"><DailyForm spent={spent}/></section>;
  const left = daily - spent;
  return <section className="@container rounded-[24px] bg-accent px-5 pt-5 pb-2 sm:px-7 sm:pt-7 sm:pb-4">
    <div className="flex items-center justify-between gap-2">
      <div className={left < 0 ? "min-w-0 text-expense" : "min-w-0"}>
        <h2 className="text-base font-semibold">{left < 0 ? "오늘 예산 초과" : "오늘 남은 돈"}</h2>
        <p className="mt-1 break-all text-[min(12cqi,44px)] leading-tight font-bold tracking-[-0.045em]">
          {Math.abs(left).toLocaleString("ko-KR")}<span className="ml-1 text-[.64em]">원</span>
        </p>
      </div>
      <Image src="/wallet.svg" alt="" width={100} height={90} className="h-auto w-[28%] max-w-28 shrink-0"/>
    </div>
    <div className="mt-5 -mb-1.5"><Meter spent={spent} budget={daily}/></div>
    <div className="flex flex-wrap items-center justify-between gap-x-2 text-sm sm:text-base">
      <span className="break-all text-muted-foreground">{won(spent)} 사용</span>
      <DailyButton spent={spent}/>
    </div>
  </section>;
}
