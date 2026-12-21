import { useId, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { changeTransaction } from "@/app/(dashboard)/transactions/actions";
import { AmountInput } from "@/components/ui/amount-input";
import { DatePicker } from "@/components/ui/date-picker";
import type { DashboardMetrics } from "@/lib/dashboard";
import { won } from "@/lib/money";
import { validEntry } from "@/lib/ledger";

export type PaymentProps = {
  today: string;
  bill: DashboardMetrics["bills"][number];
  save: typeof changeTransaction;
};

export function PaymentDialog({ today, bill, save }: PaymentProps) {
  const payment = bill.match;
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const scheduled = today.slice(0, 8) + String(bill.due ?? today.slice(-2)).padStart(2, "0");
  const initial = scheduled < today ? scheduled : today;
  const [date, setDate] = useState(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    let entry = null;
    if (!payment) {
      if (!bill.id) return setError("고정비 정보를 새로고침해 주세요.");
      const raw = String(new FormData(event.currentTarget).get("amount")).replaceAll(",", "");
      entry = {
        title: bill.title.trim(), amount: -Number(raw), date, category: "기타", memo: "", fixed_expense_id: bill.id,
      };
      if (!/^\d{1,12}$/.test(raw) || !validEntry(entry)) {
        setError("결제 금액은 1원부터 999,999,999,999원까지 입력해 주세요.");
        return;
      }
      if (date > today || date.slice(0, 7) !== today.slice(0, 7)) {
        setError("이번 달 1일부터 오늘까지 선택해 주세요.");
        return;
      }
    }
    setPending(true);
    setError("");
    try {
      const message = payment ? await save(payment.id, null, payment) : await save(null, entry);
      if (message) setError(message);
      else dialog.current?.close();
    } catch {
      setError("저장 결과를 확인하지 못했습니다. 거래 내역을 확인해 주세요.");
    } finally {
      setPending(false);
    }
  }

  return <>
    <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}
      className="min-h-11 rounded-lg bg-accent px-3 text-sm font-semibold text-primary hover:bg-hover">
      {payment ? "되돌리기" : "결제 완료"}
    </button>
    <dialog ref={dialog} aria-labelledby={titleId}
      onCancel={event => { if (pending) event.preventDefault(); }}
      onClose={() => {
        dialog.current?.querySelector("form")?.reset();
        setDate(initial);
        setError("");
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border bg-card p-5 text-foreground backdrop:bg-black/50 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 id={titleId} className="text-xl">{payment ? "결제 완료 되돌리기" : "고정비 결제 확인"}</h2>
        <button className="icon -mr-2" aria-label="결제 확인 닫기" disabled={pending} onClick={() => dialog.current?.close()}>
          <X size={20}/>
        </button>
      </div>
      <form onSubmit={submit}>
        <fieldset disabled={pending} className="grid min-w-0 gap-5">
          <p className="break-all rounded-xl bg-background p-4 font-semibold">{bill.title}</p>
          {payment ? <>
            <p className="font-semibold">{payment.date} · {won(-payment.amount)}</p>
            <p className="leading-relaxed">이 지출 한 건을 거래 내역에서 삭제하고 고정비를 결제 대기로 되돌립니다. 실제 은행이나 카드 결제는 취소되지 않습니다.</p>
          </> : <>
            <label className="grid gap-2">결제 금액 (원)
              <AmountInput name="amount" required defaultValue={(-bill.amount).toLocaleString("ko-KR")}/>
            </label>
            <DatePicker label="결제일" today={today} currentMonthOnly value={date} onChange={setDate}/>
            <p className="hint">이번 달 거래 내역에 기타 지출로 등록합니다. 다음 달 고정비는 변경되지 않습니다.</p>
          </>}
          {error && <p role="alert" className="text-sm text-expense">{error}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" className="rounded-lg px-4 hover:bg-hover" onClick={() => dialog.current?.close()}>취소</button>
            <button type="submit" className="action">{pending ? "처리 중…" : payment ? "지출 삭제 및 되돌리기" : "지출 등록"}</button>
          </div>
        </fieldset>
      </form>
    </dialog>
  </>;
}
