import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { won } from "@/lib/demo";
import { useBudget } from "./use-budget";

type Props = {
  month: string;
  custom: boolean;
  close: (notice?: string) => void;
};

function formatBudget(event: FormEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  const raw = input.value;
  if (/[^0-9,]/.test(raw)) return;

  const digits = raw.replaceAll(",", "");
  const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (formatted === raw) return;

  // 쉼표가 추가되거나 사라져도 커서 앞의 숫자 개수를 유지합니다.
  const start = input.selectionStart ?? raw.length;
  const count = raw.slice(0, start).replaceAll(",", "").length;
  let caret = 0;
  for (let seen = 0; seen < count; caret++) {
    if (formatted[caret] !== ",") seen++;
  }
  if (formatted[caret] === "," && (event.nativeEvent as InputEvent).inputType === "deleteContentForward") {
    caret++;
  }
  input.value = formatted;
  input.setSelectionRange(caret, caret);
}

export function BudgetEditor({ month, custom, close }: Props) {
  const [scope, setScope] = useState(custom ? "month" : "default");
  const [period, setPeriod] = useState(month);
  const [error, setError] = useState("");
  const recurring = useBudget("default");
  const selected = useBudget(period);
  const monthly = scope === "month";
  const target = monthly ? selected : recurring;

  function apply(amount: number | null) {
    try {
      target.save(amount);
      const label = monthly ? period.replace("-", "년 ") + "월 예산" : "기본 예산";
      close(amount ? `${label}을 ${won(amount)}으로 저장했습니다.` : `${label}을 해제했습니다.`);
    } catch {
      setError("예산을 저장할 수 없습니다. 브라우저의 사이트 데이터 설정을 확인해 주세요.");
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
    <form className="space-y-4" onSubmit={submit} onChange={() => setError("")}>
      <div className="grid gap-4">
        <label>적용 범위
          <select value={scope} onChange={event => setScope(event.target.value)}>
            <option value="default">매월 기본 예산</option>
            <option value="month">특정 월만 적용</option>
          </select>
        </label>
        {monthly && <label>적용할 월
          <Input type="month" value={period} required pattern="[0-9]{4}-(0[1-9]|1[0-2])"
            onChange={event => setPeriod(event.target.value)}/>
        </label>}
        <label>예산 금액 (원)
          <Input key={monthly ? period : "default"} name="amount" inputMode="numeric"
            onInput={formatBudget}
            defaultValue={target.amount?.toLocaleString("ko-KR") ?? ""}
            placeholder="예) 1,500,000" required />
        </label>
      </div>
      <p className="hint">
        {monthly
          ? `선택한 월에만 적용됩니다. 매월 기본 예산은 ${recurring.amount ? won(recurring.amount) + "입니다." : "설정되지 않았습니다."}`
          : "매월 같은 예산을 사용합니다. 별도로 설정한 월에는 해당 월의 예산이 우선합니다."}
        {" "}이 브라우저에 저장됩니다.
      </p>
      {error && <p role="alert" className="text-expense">{error}</p>}
      <div className="flex flex-wrap items-center justify-end gap-4 border-t pt-4">
        {target.amount && <button type="button" className="mr-auto text-expense hover:underline" onClick={() => apply(null)}>
          {monthly ? "해당 월 예산 해제" : "기본 예산 해제"}
        </button>}
        <button type="button" className="text-link" onClick={() => close()}>취소</button>
        <button className="action" type="submit">저장</button>
      </div>
    </form>
  );
}
