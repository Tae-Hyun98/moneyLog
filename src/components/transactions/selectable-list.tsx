import { useId, useRef, useState, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { won } from "@/lib/money";
import type { DeleteTransactions, Transaction } from "@/types/transaction";
import { TransactionList } from "./list";

type Props = {
  rows: Transaction[]; today: string; period: string; filtered: boolean; empty?: string;
  remove: DeleteTransactions; children: ReactNode; add: ReactNode;
};

export function SelectableList({ rows, today, period, filtered, empty, remove, children, add }: Props) {
  const [ids, setIds] = useState<Set<string> | null>(null);
  const [target, setTarget] = useState<Transaction[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const selected = ids ? rows.filter(row => ids.has(row.id)) : [];
  const all = rows.length > 0 && selected.length === rows.length;
  const income = target.reduce((sum, row) => sum + Math.max(0, row.amount), 0);
  const expense = target.reduce((sum, row) => sum - Math.min(0, row.amount), 0);

  function toggle(id: string) {
    const next = new Set(ids);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setIds(next);
  }

  function confirm(items: Transaction[]) {
    setError("");
    setTarget(items);
    dialog.current?.showModal();
  }

  async function submit() {
    if (pending || !target.length) return;
    const current = new Map(rows.map(row => [row.id, row]));
    if (target.some(row => JSON.stringify(current.get(row.id)) !== JSON.stringify(row))) {
      setError("거래가 변경됐어요. 취소한 뒤 다시 선택해 주세요.");
      return;
    }
    setPending(true);
    try {
      const message = await remove(target.map(row => row.id), period);
      if (message) return setError(message);
      setIds(null);
      setNotice(target.length + "건을 삭제했어요.");
      dialog.current?.close();
    } catch {
      setError("삭제 결과를 확인하지 못했어요. 목록을 다시 확인해 주세요.");
    } finally {
      setPending(false);
    }
  }

  return <>
    <div className="mt-4 mb-2 flex flex-wrap items-center gap-3">
      {ids ? <label className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
        <input type="checkbox" className="size-5 accent-primary" checked={all} disabled={!rows.length}
          ref={node => { if (node) node.indeterminate = !!selected.length && !all; }}
          onChange={() => setIds(new Set(all ? [] : rows.map(row => row.id)))}/>
        전체 선택
      </label> : children}
      {(rows.length > 0 || ids) && <button type="button" className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold hover:bg-hover"
        onClick={() => { setIds(ids ? null : new Set()); setNotice(""); }}>
        {ids ? "취소" : <><Trash2 size={18} aria-hidden/>삭제</>}
      </button>}
    </div>
    {notice && <p className="hint mb-2" role="status">{notice}</p>}
    <TransactionList rows={rows} today={today} filtered={filtered} empty={empty}
      selection={ids ? { ids, toggle } : undefined}/>
    {ids ? <div className="sticky bottom-[calc(5.75rem+env(safe-area-inset-bottom))] mt-5 flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-2 shadow-sm md:bottom-4">
      <button type="button" className="min-h-11 rounded-xl px-3 font-semibold text-expense enabled:hover:bg-hover disabled:opacity-40"
        disabled={!rows.length} onClick={() => confirm(rows)}>모두 삭제</button>
      <button type="button" disabled={!selected.length} onClick={() => confirm(selected)}
        className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-700 px-3 font-semibold text-white enabled:hover:bg-red-800 disabled:opacity-40">
        <Trash2 size={17} aria-hidden/>{selected.length}건 선택 삭제
      </button>
    </div> : add}
    <dialog ref={dialog} className="sheet" aria-labelledby={title}
      onCancel={event => { if (pending) event.preventDefault(); }} onClose={() => setTarget([])}>
      <div className="space-y-2">
        <h2 id={title}>거래 {target.length}건을 삭제할까요?</h2>
        <p className="hint">{period} · {filtered ? "검색·필터 결과" : "조회 목록"} 중 {target.length}건</p>
      </div>
      <dl className="space-y-3 rounded-2xl bg-hover p-4">
        <div className="flex flex-wrap justify-between gap-2"><dt>수입</dt><dd className="break-all font-bold text-income">{won(income)}</dd></div>
        <div className="flex flex-wrap justify-between gap-2"><dt>지출</dt><dd className="break-all font-bold text-expense">{won(expense)}</dd></div>
      </dl>
      <div className="space-y-2 text-sm">
        {target.some(row => row.fixed_expense_id) && <p>고정지출 결제 기록이 포함돼요. 일정은 남고 결제 예정액이 달라질 수 있어요.</p>}
        <p>삭제한 거래는 복구할 수 없어요. 실제 카드 결제는 취소되지 않아요.</p>
      </div>
      {error && <p role="alert" className="text-expense">{error}</p>}
      <div className="flex justify-end gap-3">
        <button type="button" className="min-h-11 px-4" disabled={pending} onClick={() => dialog.current?.close()}>취소</button>
        <button type="button" disabled={pending || !!error || !target.length} onClick={submit}
          className="min-h-11 rounded-xl bg-red-700 px-5 font-semibold text-white enabled:hover:bg-red-800 disabled:opacity-50">
          {pending ? "삭제 중…" : "삭제하기"}
        </button>
      </div>
    </dialog>
  </>;
}
