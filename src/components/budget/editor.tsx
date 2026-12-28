import { useRef, useState, type FormEvent } from "react";
import { AmountInput } from "@/components/ui/amount-input";
import { DatePicker } from "@/components/ui/date-picker";
import { Select } from "@/components/ui/select";
import { won } from "@/lib/money";
import { useBudget } from "./use-budget";

type Props = {
  month: string;
  currentMonth: string;
  custom: boolean;
  close: (notice?: string) => void;
};

export function BudgetEditor({ month, currentMonth, custom, close }: Props) {
  const amountField = useRef<HTMLInputElement>(null);
  const [scope, setScope] = useState(custom ? "month" : "default");
  const [period, setPeriod] = useState(month);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const recurring = useBudget("default");
  const selected = useBudget(period);
  const monthly = scope === "month";
  const target = monthly ? selected : recurring;

  async function apply(amount: number | null) {
    if (pending) return;
    setPending(true);
    try {
      const problem = await target.save(amount);
      if (problem) {
        setError(problem);
        return;
      }
      const label = monthly ? period.replace("-", "년 ") + "월 예산" : "기본 예산";
      close(amount ? `${label}을 ${won(amount)}으로 저장했습니다.` : `${label}을 해제했습니다.`);
    } catch {
      setError(target.synced ? "계정에 저장하지 못했습니다. 연결 상태를 확인해 주세요." : "브라우저의 사이트 데이터 설정을 확인해 주세요.");
    } finally {
      setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const raw = String(new FormData(event.currentTarget).get("amount")).trim();
    const amount = Number(raw.replaceAll(",", ""));
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw) || !Number.isSafeInteger(amount) || amount < 1) {
      setError("예산은 1원 이상의 정수로 입력해 주세요.");
      return;
    }
    apply(amount);
  }

  return (
    <form className="space-y-5" onSubmit={submit} onChange={() => setError("")}>
      <fieldset disabled={pending} className="grid min-w-0 gap-5">
        <Select label="적용 범위" value={scope} onChange={value => { setScope(value); setError(""); }}
          options={[
            { value: "default", label: "매월 기본 예산" },
            { value: "month", label: "특정 월만 적용" },
          ]}/>
        {monthly && <DatePicker label="적용할 월" mode="month" today={currentMonth} value={period}
          onChange={next => { setPeriod(next); setError(""); }}/>}
        <label>예산 금액 (원)
          <AmountInput ref={amountField} className="h-14 bg-accent text-xl font-bold md:text-xl" key={monthly ? period : "default"} name="amount"
            defaultValue={target.amount?.toLocaleString("ko-KR") ?? ""}
            placeholder="예) 1,500,000" required />
        </label>
        <div className="-mt-2 flex gap-2">
          {[80, 120, 150].map(n => <button type="button" key={n}
            className="min-h-11 flex-1 rounded-xl border text-sm font-semibold hover:bg-hover" onClick={() => {
              if (amountField.current) amountField.current.value = (n * 10000).toLocaleString("ko-KR");
              setError("");
            }}>{n}만원</button>)}
        </div>
        {target.legacy && <button type="button" className="text-link text-left" onClick={() => apply(target.legacy ?? null)}>
          이 브라우저의 기존 예산 {won(target.legacy)}을 계정에 저장
        </button>}
      </fieldset>
      <p className="hint">
        {monthly
          ? `선택한 월에만 적용됩니다. 매월 기본 예산은 ${recurring.amount ? won(recurring.amount) + "입니다." : "설정되지 않았습니다."}`
          : "매월 같은 예산을 사용합니다. 별도로 설정한 월에는 해당 월의 예산이 우선합니다."}
        {" "}{target.synced ? "로그인한 계정에 저장됩니다." : "이 브라우저에 저장됩니다."}
      </p>
      {error && <p role="alert" className="text-expense">{error}</p>}
      <div className="flex flex-wrap items-center justify-end gap-4 border-t pt-5">
        {target.amount && <button type="button" disabled={pending} className="mr-auto text-expense hover:underline" onClick={() => apply(null)}>
          {monthly ? "해당 월 예산 해제" : "기본 예산 해제"}
        </button>}
        <button type="button" className="text-link" onClick={() => close()}>취소</button>
        <button className="action" disabled={pending} type="submit">{pending ? "저장 중…" : "저장"}</button>
      </div>
    </form>
  );
}
