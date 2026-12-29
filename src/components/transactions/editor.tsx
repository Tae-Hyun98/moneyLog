import Link from "next/link";
import { useRouter } from "next/navigation";
import { CloseTransaction } from "./trigger";
import { useContext, useRef, useState } from "react";
import { ChevronLeft, Trash2, X } from "lucide-react";
import { SignedAmount } from "@/components/ui/signed-amount";
import { isSample } from "@/lib/demo";
import { won } from "@/lib/money";
import { monthLink } from "@/lib/calendar";
import type { FixedExpense } from "@/lib/monthly-plan";
import type { SaveTransaction, Transaction } from "@/types/transaction";

import { CategoryIcon } from "./category-icon";
import { EntryForm } from "./entry-form";
import { editorData } from "@/app/(dashboard)/transactions/editor-data";
import { EditorSkeleton } from "@/components/ui/loading";

type Props = {
  item?: Transaction;
  entries: Transaction[];
  expenses: FixedExpense[] | null;
  today: string;
  initialDate: string;
  month: string;
  demo: boolean;
  loadOnEdit?: boolean;
  previewStatus?: "loading" | "error";
  save: SaveTransaction;
};

export function Editor({ item, today, entries, expenses, initialDate, month, demo, save, loadOnEdit, previewStatus }: Props) {
  const close = useContext(CloseTransaction);
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const favorites = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState(!item);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [context, setContext] = useState<Awaited<ReturnType<typeof editorData>>>();
  const [loading, setLoading] = useState(false);

  async function startEditing() {
    if (item && loadOnEdit && !context) {
      setLoading(true);
      setError("");
      try {
        const data = await editorData(item.id, month);
        const fresh = data.rows?.find(row => row.id === item.id);
        if (!fresh || fresh.amount !== item.amount || fresh.date !== item.date ||
          fresh.category !== item.category || fresh.title !== item.title || fresh.memo !== item.memo ||
          fresh.fixed_expense_id !== item.fixed_expense_id) {
          setError("거래가 변경되었거나 삭제됐어요. 목록을 새로고침한 후 다시 확인해 주세요.");
          return;
        }
        setContext(data);
      } catch {
        setError("수정 정보를 불러오지 못했어요. 다시 시도해 주세요.");
        return;
      } finally {
        setLoading(false);
      }
    }
    setEditing(true);
  }

  async function commit(entry: Omit<Transaction, "id"> | null) {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const message = await save(item?.id ?? null, entry, !entry && item?.fixed_expense_id ? item : undefined);
      if (!message) {
        if (close) return close();
        const day = entry?.date ?? item?.date ?? today;
        router.replace(monthLink("/transactions", day.slice(0, 7)) + "&date=" + day);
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

  if (loading) return <div className="relative">
    <EditorSkeleton detail={false}/>
    {close && <button className="icon absolute top-0 right-0" aria-label="닫기" onClick={close}><X/></button>}
  </div>;

  return (
    <section aria-busy={pending} className={`quick-entry flex flex-col gap-4${close ? "" : " surface mx-auto w-full max-w-lg"}`}>
      <div className="flex items-center gap-1">
        {editing && item
          ? <button className="icon -ml-2" type="button" aria-label="수정 취소" disabled={pending} onClick={() => { setEditing(false); setError(""); }}><ChevronLeft/></button>
          : close ? null : <Link className="icon -ml-2" aria-label="내역으로" href={monthLink("/transactions", month) + (item ? "&date=" + item.date : "")}><ChevronLeft/></Link>}
        <h1 className="mr-auto text-xl">{item ? editing ? "거래 수정" : "거래 상세" : "빠른 기록"}</h1>
        {!item && <button className="text-link text-sm" onClick={() => favorites.current?.showModal()}>자주 쓰는 거래</button>}
        {close && <button type="button" className="icon -mr-1" disabled={pending} aria-label="닫기" onClick={close}><X size={21}/></button>}
      </div>
      {item?.fixed_expense_id && <p className="hint">결제 일정과 연결된 지출이에요. 메모를 바꿔도 연결은 유지돼요.</p>}
      {item && !editing ? <>
        <div className="space-y-3 pt-3 pb-2">
          <CategoryIcon name={item.category}/>
          <h2 className="break-all text-2xl">{item.title}</h2>
          <p className="break-all text-3xl font-bold"><SignedAmount value={item.amount}/></p>
        </div>
        <dl className="space-y-4 border-t py-5">
          {[["거래일", item.date.replaceAll("-", ".")], ["구분", item.amount > 0 ? "수입" : "지출"], ["카테고리", item.category], ["메모", item.memo || "없음"]].map(([label, value]) =>
            <div key={label} className="flex justify-between gap-6"><dt className="shrink-0 text-muted-foreground">{label}</dt><dd className="break-all text-right font-medium">{value}</dd></div>)}
        </dl>
        <button disabled={pending} className="action min-h-13 w-full" onClick={startEditing}>거래 수정</button>
        <button disabled={pending} className="flex min-h-11 w-full items-center justify-center gap-2 text-expense"
          onClick={() => dialog.current?.showModal()}><Trash2 size={17}/>거래 삭제</button>
      </> : <EntryForm item={item} today={context?.today ?? today} initialDate={initialDate || (month < today.slice(0, 7) ? month + "-01" : today)}
        previewStatus={previewStatus} favorites={favorites} entries={context?.rows ?? entries} expenses={context ? context.expenses : expenses} pending={pending} commit={commit} setError={setError}/>}
      {error && <p role="alert" className="text-expense">{error}</p>}
      {demo && <p className="hint text-center">{item && isSample(item.id) ? "예시 거래입니다. 수정해도 예시로 구분됩니다." : "이 브라우저에만 저장됩니다."}</p>}
      {item && (
        <dialog
          ref={dialog}
          aria-labelledby="delete-title"
          className="sheet max-w-sm"
        >
          <h2 id="delete-title">{item.fixed_expense_id ? "결제 기록을 되돌릴까요?" : "거래를 삭제할까요?"}</h2>
          <p className="break-all">
            {item.title} · {won(item.amount)}
          </p>
          <p className="hint">{item.fixed_expense_id ? "이 지출만 삭제돼요. 실제 카드 결제는 취소되지 않아요." : "삭제한 거래는 복구할 수 없습니다."}</p>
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
    </section>
  );
}
