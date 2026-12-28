import { useEffect, useRef, useState, type FormEvent } from "react";
import { Trash2, X } from "lucide-react";
import { AmountInput } from "@/components/ui/amount-input";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { expenseError, type FixedExpense } from "@/lib/monthly-plan";

const paymentDays = [
  { value: "", label: "일자 미정" },
  ...Array.from({ length: 31 }, (_, i) => ({
    value: String(i + 1),
    label: i + 1 + "일",
  })),
];

type Props = {
  month: string;
  item?: FixedExpense;
  suggestion?: string;
  onClose: () => void;
  onApply: (item: FixedExpense | null) => void;
};

export function ExpenseDialog({ item, suggestion, month, onClose, onApply }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const price = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(item?.title ?? suggestion ?? "");
  const [day, setDay] = useState(String(item?.day ?? ""));
  const [once, setOnce] = useState(!!item?.month);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const digits = (price.current?.value ?? "").replaceAll(",", "");
    const expense = {
      title: title.trim(),
      month: once ? item?.month ?? month : undefined,
      day: day ? Number(day) : undefined,
      amount: /^\d{1,12}$/.test(digits) ? -Number(digits) : NaN,
    };
    const message = expenseError([expense]);
    if (message) return setError(message);
    onApply(expense);
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="expense-heading"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border bg-card p-5 text-foreground shadow-xl backdrop:bg-black/50 sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2 id="expense-heading" className="text-xl">
          {item ? "지출 일정 수정" : "지출 일정 추가"}
        </h2>
        <button
          type="button"
          className="icon -mr-2"
          aria-label="닫기"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>
      <form
        hidden={removing}
        className="space-y-5"
        onSubmit={submit}
        onChange={() => setError("")}
      >
        <div className="tabs" role="group" aria-label="반복 주기">
          <button type="button" aria-pressed={once} onClick={() => setOnce(true)}>한 번만</button>
          <button type="button" aria-pressed={!once} onClick={() => setOnce(false)}>매달 반복</button>
        </div>
        {once && <p className="hint">{item?.month ?? month}에만 반영해요.</p>}
        <label>
          항목명
          <Input
            required
            maxLength={50}
            placeholder="예) 휴대폰 요금"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        {!item && (
          <div className="-mt-3 flex flex-wrap gap-2">
            {["통신비", "OTT", "월세", "보험료"].map((name) => (
              <button
                key={name}
                type="button"
                className="rounded-lg bg-background px-3 py-2 text-sm hover:bg-accent"
                onClick={() => {
                  setTitle(name);
                  setError("");
                  price.current?.focus();
                }}
              >
                {name}
              </button>
            ))}
          </div>
        )}
        <label>
          결제 금액 (원)
          <AmountInput
            ref={price}
            required
            maxLength={15}
            placeholder="예) 55,000"
            defaultValue={item ? (-item.amount).toLocaleString("ko-KR") : ""}
          />
        </label>
        <Select
          label="결제일"
          options={paymentDays}
          value={day}
          onChange={setDay}
        />
        {Number(day) > 28 && (
          <p className="hint">해당 날짜가 없는 달에는 말일로 표시합니다.</p>
        )}
        {error && (
          <p role="alert" className="text-expense">
            {error}
          </p>
        )}
        <div className="flex items-center justify-end gap-3 border-t pt-4">
          {item && (
            <button
              type="button"
              className="icon mr-auto text-expense"
              aria-label="일정 삭제"
              onClick={() => setRemoving(true)}
            >
              <Trash2 size={18} />
            </button>
          )}
          <button type="button" onClick={onClose}>
            취소
          </button>
          <button type="submit" className="action">
            {item ? "목록에 반영" : "목록에 추가"}
          </button>
        </div>
      </form>
      {removing && (
        <div>
          <p className="break-all">
            {item?.title} 항목을 일정에서 삭제할까요?
          </p>
          <p className="hint mt-2">이미 등록한 지출은 유지됩니다.</p>
          <div className="mt-5 flex justify-end gap-4">
            <button type="button" onClick={() => setRemoving(false)}>
              취소
            </button>
            <button
              type="button"
              className="rounded-lg bg-red-700 px-4 py-2 text-white"
              onClick={() => onApply(null)}
            >
              삭제
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
