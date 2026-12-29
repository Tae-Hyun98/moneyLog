import { useQueryClient } from "@tanstack/react-query";
import { refreshSettings } from "@/lib/ledger-queries";
import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { appendExpenses } from "@/app/(dashboard)/plan/actions";
import { ExpenseDialog } from "@/components/plan/expense-dialog";
import { AmountInput } from "@/components/ui/amount-input";
import { emptyPlan, planError, planKey, type MonthlyPlan, type FixedExpense } from "@/lib/monthly-plan";
import { dailyWallet, dashboardMetrics } from "@/lib/dashboard";
import { won } from "@/lib/money";
import type { Transaction } from "@/types/transaction";

function appendDemo(items: FixedExpense[]) {
  const raw = localStorage.getItem(planKey);
  const plan: MonthlyPlan = raw ? JSON.parse(raw) : emptyPlan;
  if (planError(plan)) return "기존 급여와 고정지출을 확인할 수 없어요.";
  const next = { ...plan, expenses: [...plan.expenses, ...items.filter(item => !plan.expenses.some(row => row.id === item.id))] };
  const problem = planError(next);
  if (problem) return problem;
  localStorage.setItem(planKey, JSON.stringify(next));
  window.dispatchEvent(new Event(planKey));
  return null;
}

type Props = {
  today: string; rows: Transaction[]; expenses: FixedExpense[]; daily: number | null;
  initial: number | null; monthly: boolean; demo: boolean; synced: boolean;
  save: (value: number) => Promise<string | null>; close: () => void;
};

export function Setup({ today, rows, expenses, daily, initial, monthly, demo, synced, save, close }: Props) {
  const client = useQueryClient();
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState(initial ?? 1500000);
  const [drafts, setDrafts] = useState<FixedExpense[]>([]);
  const [dialog, setDialog] = useState<{ suggestion?: string; item?: FixedExpense }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const additions = drafts.filter(item => !expenses.some(row => row.id === item.id));
  const metrics = dashboardMetrics(rows, [...expenses, ...additions], today, amount);
  const { left } = dailyWallet(metrics, daily);
  const pending = metrics.bills.filter(bill => !bill.match);
  async function finish() {
    setBusy(true);
    setError("");
    try {
      if (!saved && additions.length) {
        const message = demo ? appendDemo(additions) : await appendExpenses(additions);
        if (message) return setError(message);
        setSaved(true);
        if (!demo) await Promise.all([refreshSettings(client), client.invalidateQueries({ queryKey: ["plan"] })]);
      }
      const message = initial === amount ? null : await save(amount);
      if (message) return setError(message);
      close();
    } catch { setError("저장 상태를 확인할 수 없어요. 연결을 확인하고 다시 시도해 주세요."); }
    finally { setBusy(false); }
  }
  return <section className="surface mx-auto w-full max-w-lg space-y-6">
    <div className="flex items-center justify-between">
      <span className="font-bold text-primary">시작 설정 {step} / 3</span>
      <button className="min-h-11 text-sm text-muted-foreground" disabled={busy} onClick={close}>나중에 하기</button>
    </div>
    <div className="flex gap-2">{[1,2,3].map(n => <div key={n} className={"h-1 flex-1 rounded-full " + (n <= step ? "bg-primary" : "bg-hover")}/>)}</div>
    {step === 1 ? <>
      <div><h2 className="text-2xl">한 달에 얼마까지 쓸까요?</h2>
        <p className="hint mt-2">고정지출을 포함해 {monthly ? "이번 달에만" : "매달 기본으로"} 적용해요. 나중에 설정에서 바꿀 수 있어요.</p></div>
      <label className="relative block">
        <AmountInput aria-label="월 예산" className="h-16 rounded-2xl bg-accent pr-12 text-right text-2xl font-bold md:text-2xl"
          maxLength={15} placeholder="0" value={amount ? amount.toLocaleString("ko-KR") : ""}
          onChange={event => {
            const digits = event.target.value.replaceAll(",", "");
            if (/^\d{0,12}$/.test(digits)) setAmount(Number(digits));
          }}/>
        <span className="absolute right-5 top-1/2 -translate-y-1/2">원</span>
      </label>
      <div className="flex gap-2">{[100,150,200].map(n => <button key={n} aria-pressed={amount === n * 10000}
        onClick={() => setAmount(n * 10000)} className="min-h-11 flex-1 rounded-xl border font-semibold aria-pressed:border-primary aria-pressed:text-primary">{n}만원</button>)}</div>
      {!synced && <p className="hint">예산은 이 브라우저에 저장돼요.</p>}
    </> : step === 2 ? <>
      <div><h2 className="text-2xl">앞으로 나갈 돈이 있나요?</h2>
        <p className="hint mt-2">결제할 돈을 미리 빼고 계산해요. 없으면 바로 다음으로 넘어가세요.</p></div>
      <div className="flex flex-wrap gap-2">{["통신비", "구독 서비스", "월세", "보험료", "직접 추가"].map(title =>
        <button key={title} className="flex min-h-11 items-center gap-1 rounded-xl bg-accent px-3 font-semibold text-primary"
          onClick={() => setDialog({ suggestion: title === "직접 추가" ? "" : title })}><Plus size={15}/>{title}</button>)}</div>
      <div className="divide-y">
        {pending.filter(b => !additions.some(a => a.id === b.id)).map(b => <p key={b.id} className="flex justify-between gap-2 break-all py-3">{b.title}<b>{won(-b.amount)}</b></p>)}
        {additions.map(item => <button key={item.id} className="flex min-h-12 w-full items-center justify-between gap-2 break-all text-left" onClick={() => setDialog({ item })}>
          {item.title}<span className="font-semibold">{won(-item.amount)} · 수정</span></button>)}
      </div>
      <p className="flex justify-between gap-2">결제 예정 <b>{won(metrics.reserved)}</b></p>
    </> : <>
      <div className="rounded-3xl bg-accent p-6">
        <Check className="mb-4 text-primary"/><h2>{(left ?? 0) < 0 ? "오늘 한도 초과" : "오늘 더 쓸 수 있는 돈"}</h2>
        <p className="mt-2 break-all text-3xl font-bold">{won(Math.abs(left ?? 0))}</p>
        <p className="hint mt-3">오늘부터 {metrics.remainingDays}일 기준{daily ? " · 하루 최대 " + won(daily) : ""}</p>
      </div>
      <div className="space-y-3">
        <p className="flex justify-between">월 예산<b>{won(amount)}</b></p>
        <p className="flex justify-between">기록한 지출<b>{won(amount - metrics.reserved - (metrics.available ?? 0))}</b></p>
        <p className="flex justify-between">결제 예정<b>{won(metrics.reserved)}</b></p>
        <p className="flex justify-between border-t pt-3">{(metrics.available ?? 0) < 0 ? "이번 달 부족액" : "이번 달 남은 생활비"}<b>{won(Math.abs(metrics.available ?? 0))}</b></p>
      </div>
    </>}
    {error && <p role="alert" className="text-expense">{saved && "고정지출은 저장됐어요. "}{error}</p>}
    <div className="flex gap-3">
      {step > 1 && !saved && <button className="px-4" disabled={busy} onClick={() => { setError(""); setStep(step - 1); }}>이전</button>}
      <button className="action min-h-13 flex-1" disabled={!amount || busy} onClick={() => step < 3 ? setStep(step + 1) : finish()}>
        {busy ? "저장 중…" : step === 3 ? "저장하고 시작하기" : "다음"}</button>
    </div>
    {dialog && <ExpenseDialog {...dialog} month={today.slice(0, 7)} onClose={() => setDialog(undefined)}
      onApply={value => {
        const id = dialog.item?.id ?? crypto.randomUUID();
        const others = drafts.filter(row => row.id !== id);
        setDrafts(value ? [...others, { ...value, id }] : others);
        setDialog(undefined);
      }}/>}
  </section>;
}
