import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-picker";
import { Select } from "@/components/ui/select";
import { AmountInput } from "@/components/ui/amount-input";
import { Trash2 } from "lucide-react";
import { categories, validEntry } from "@/lib/ledger";
import { isSample } from "@/lib/demo";
import { won } from "@/lib/money";
import { monthLink } from "@/lib/calendar";
import type { Transaction } from "@/types/transaction";
import type { changeTransaction } from "@/app/(dashboard)/transactions/actions";

type Props = {
  item?: Transaction;
  today: string;
  month: string;
  demo: boolean;
  save: typeof changeTransaction;
};

export function Editor({ item, today, month, demo, save }: Props) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);
  const [date, setDate] = useState(item?.date ?? (month < today.slice(0, 7) ? month + "-01" : today));
  const [error, setError] = useState("");

  async function commit(entry: Omit<Transaction, "id"> | null) {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const message = await save(item?.id ?? null, entry);
      if (!message) {
        router.replace(monthLink("/transactions", entry?.date.slice(0, 7) ?? month));
        return;
      }
      setError(message);
    } catch {
      setError(
        "처리 결과를 확인할 수 없습니다. 목록을 확인한 뒤 다시 시도해 주세요."
      );
    }
    setPending(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (key: string) => String(data.get(key) ?? "").trim();
    const digits = field("amount").replaceAll(",", "");
    if (!/^\d+$/.test(digits) || Number(digits) < 1 || digits.length > 12) {
      setError("금액은 1원부터 999,999,999,999원까지 정수로 입력해 주세요.");
      return;
    }
    const entry = {
      title: field("title"),
      date: field("date"),
      category: field("category"),
      memo: field("memo"),
      fixed_expense_id: item?.fixed_expense_id,
      amount: Number(digits) * (field("type") === "income" ? 1 : -1),
    };
    if (!validEntry(entry))
      return setError("거래명과 날짜, 카테고리를 확인해 주세요.");
    void commit(entry);
  }

  return (
    <Card className="mx-auto w-full max-w-xl space-y-6">
      <h1>{item ? "거래 수정" : "거래 등록"}</h1>
      {demo && (
        <p className="hint">
          {item && isSample(item.id)
            ? "예시 거래입니다. 수정해도 예시로 구분됩니다."
            : "이 브라우저에만 저장됩니다."}
        </p>
      )}
      {item?.fixed_expense_id && <p className="hint"><span className="mr-2 rounded-md bg-accent px-2 py-1 text-primary">고정비</span>메모를 수정해도 결제 연결이 유지됩니다.</p>}
      <form onSubmit={submit} className="space-y-5">
        <fieldset disabled={pending} className="grid min-w-0 gap-5">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="유형"
              disabled={!!item?.fixed_expense_id}
              name="type"
              defaultValue={item && item.amount > 0 ? "income" : "expense"}
              options={[
                { value: "expense", label: "지출" },
                { value: "income", label: "수입" },
              ]}
            />
            <Select
              label="카테고리"
              name="category"
              defaultValue={item?.category}
              options={categories.map((value) => ({ value, label: value }))}
            />
          </div>
          <label>
            거래명
            <Input
              name="title"
              defaultValue={item?.title}
              required
              maxLength={100}
              placeholder="예) 점심 식사"
            />
          </label>
          <label>
            금액 (원)
            <AmountInput
              name="amount"
              required
              placeholder="0"
              defaultValue={
                item && Math.abs(item.amount).toLocaleString("ko-KR")
              }
            />
          </label>
          <DatePicker
            label="날짜"
            name="date"
            today={today}
            value={date}
            onChange={setDate}
          />
          <label>
            메모
            <Input
              name="memo"
              maxLength={500}
              defaultValue={item?.memo}
              placeholder="선택 사항"
            />
          </label>
        </fieldset>
        {error && (
          <p role="alert" className="text-expense">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-end gap-4 border-t pt-5">
          {item && (
            <button
              type="button"
              disabled={pending}
              className="mr-auto flex min-h-11 items-center gap-1 text-expense hover:underline"
              onClick={() => dialog.current?.showModal()}
            >
              <Trash2 size={16} />
              삭제
            </button>
          )}
          <Link className="text-link" href={monthLink("/transactions", month)}>
            목록으로
          </Link>
          <button disabled={pending} className="action max-md:min-w-24">
            {pending ? "처리 중…" : "저장"}
          </button>
        </div>
      </form>
      {item && (
        <dialog
          ref={dialog}
          aria-labelledby="delete-title"
          className="m-auto w-[calc(100%-2rem)] max-w-sm space-y-4 rounded-2xl border bg-card p-6 text-foreground backdrop:bg-black/50"
        >
          <h2 id="delete-title">거래를 삭제할까요?</h2>
          <p className="break-all">
            {item.title} · {won(item.amount)}
          </p>
          <p className="hint">삭제한 거래는 복구할 수 없습니다.</p>
          <div className="flex justify-end gap-4">
            <button type="button" onClick={() => dialog.current?.close()}>
              취소
            </button>
            <button
              type="button"
              className="rounded-lg bg-red-700 px-4 py-2 text-white hover:bg-red-800"
              onClick={() => {
                dialog.current?.close();
                void commit(null);
              }}
            >
              거래 삭제
            </button>
          </div>
        </dialog>
      )}
    </Card>
  );
}
