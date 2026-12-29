import { useMemo, useRef, useState, type RefObject } from "react";
import { Delete, Pencil, X } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { usePreferences } from "@/components/layout/preferences";
import { Select } from "@/components/ui/select";
import { categories, validEntry } from "@/lib/ledger";
import { won } from "@/lib/money";
import { useBudget } from "@/components/budget/use-budget";
import { dailyWallet, dashboardMetrics } from "@/lib/dashboard";
import type { FixedExpense } from "@/lib/monthly-plan";
import type { Transaction } from "@/types/transaction";
import { CategoryIcon } from "./category-icon";

type Props = {
  item?: Transaction;
  previewStatus?: "loading" | "error";
  today: string;
  initialDate: string;
  entries: Transaction[];
  expenses: FixedExpense[] | null;
  favorites: RefObject<HTMLDialogElement | null>;
  pending: boolean;
  commit: (row: Omit<Transaction, "id">) => void;
  setError: (error: string) => void;
};

function frequentEntries(entries: Transaction[]) {
  const counts = new Map<string, { row: Transaction; count: number }>();
  for (const row of entries) {
    if (row.fixed_expense_id || row.amount >= 0) continue;
    const key = row.category + ":" + row.title;
    const match = counts.get(key);
    if (match) match.count++;
    else counts.set(key, { row, count: 1 });
  }
  return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 8);
}

export function EntryForm({ previewStatus, item, today, initialDate, entries, expenses, favorites, pending, commit, setError }: Props) {
  const { daily } = usePreferences();
  const notes = useRef<HTMLDialogElement>(null);
  const [session, setSession] = useState(0);
  const [income, setIncome] = useState(!!item && item.amount > 0);
  const [category, setCategory] = useState(item?.category ?? "식비");
  const [digits, setDigits] = useState(item ? String(Math.abs(item.amount)) : "");
  const [date, setDate] = useState(item?.date ?? initialDate);
  const [title, setTitle] = useState(item?.title ?? "");
  const [memo, setMemo] = useState(item?.memo ?? "");
  const choices = income ? ["급여", "부수입", "기타"] : ["식비", "교통", "쇼핑", "주거", "기타"];
  if (!choices.includes(category)) choices.push(category);
  const frequent = useMemo(() => frequentEntries(entries), [entries]);
  const amount = Number(digits) * (income ? 1 : -1);
  const entry = { title: title.trim() || category, amount, date, category, memo: memo.trim(), fixed_expense_id: item?.fixed_expense_id };
  const base = useBudget("default");
  const monthly = useBudget(today.slice(0, 7));
  const budget = monthly.amount ?? base.amount ?? null;
  const preview = base.status !== "error" && expenses && !income && date === today && !item?.fixed_expense_id
    ? dailyWallet(dashboardMetrics([{ ...entry, id: item?.id ?? "preview" }, ...entries.filter(row => row.id !== item?.id)], expenses, today, budget), daily).left : null;

  function update(raw: string) {
    const next = raw.replaceAll(",", "").replace(/^0+/, "");
    if (/^\d{0,12}$/.test(next)) {
      setDigits(next);
      setError("");
    } else setError("12자리 이하의 숫자를 입력해 주세요.");
  }

  return <>
    <form onSubmit={event => {
      event.preventDefault();
      if (date > today || !validEntry(entry)) return setError("금액과 날짜를 확인해 주세요.");
      commit(entry);
    }}>
      <fieldset disabled={pending} className="grid min-w-0 gap-4 sm:gap-5">
        <div className="tabs" role="group" aria-label="거래 유형">
          {[false, true].map(positive => <button key={String(positive)} type="button" disabled={!!item?.fixed_expense_id}
            aria-pressed={income === positive} className={positive ? "aria-pressed:text-income" : "aria-pressed:text-expense"}
            onClick={() => { if (income !== positive) { setIncome(positive); setCategory(positive ? "급여" : "식비"); } }}>
            {positive ? "+ 수입" : "− 지출"}
          </button>)}
        </div>
        <div className="py-2 text-center">
          <label className="flex items-center justify-center gap-1 text-2xl font-bold">
            <input aria-label="거래 금액" name="amount" inputMode="none" autoComplete="off" placeholder="0"
              className="max-w-[90%] border-none bg-transparent px-0 text-right font-bold tracking-tight placeholder:text-muted-foreground focus:shadow-none focus-visible:outline-2"
              style={{ width: Math.max(1.2, Math.abs(amount).toLocaleString("ko-KR").length + .3) + "ch", fontSize: digits.length > 9 ? "clamp(21px,6vw,30px)" : "clamp(29px,8vw,40px)" }}
              value={digits ? Math.abs(amount).toLocaleString("ko-KR") : ""} onFocus={e => e.target.select()} onChange={e => update(e.target.value)}/>
            원
          </label>
          <p aria-live="polite" className={"mt-2 text-sm font-medium " + (preview !== null && preview < 0 ? "text-expense" : "text-primary")}>
            {previewStatus === "loading" && !income && date === today
              ? <span role="status" className="mx-auto block h-5 w-40 rounded-lg bg-foreground/10 motion-safe:animate-pulse"><span className="sr-only">남은 금액 확인 중</span></span>
              : previewStatus === "error" && !income && date === today ? "남은 금액을 확인할 수 없어요"
              : preview === null ? income ? "수입은 월 예산에 더해지지 않아요" : "월 지출에 반영돼요" :
              (amount ? "기록하면 오늘 " : "오늘 ") + won(Math.abs(preview)) + (preview < 0 ? " 초과해요" : " 남아요")}
          </p>
        </div>
        <div className="flex flex-wrap justify-evenly gap-y-2" role="group" aria-label="카테고리">
          {choices.map(name => <button key={name} type="button" aria-pressed={name === category}
            onClick={() => setCategory(name)}
            className="flex min-w-12 flex-col items-center gap-2 rounded-2xl text-sm font-medium hover:text-primary aria-pressed:font-bold aria-pressed:text-primary aria-pressed:*:ring-2 aria-pressed:*:ring-primary">
            <CategoryIcon name={name}/>{name}
          </button>)}
        </div>
        <div className="grid grid-cols-2 items-center gap-3">
          <DatePicker label="거래일" hideLabel today={today} value={date} onChange={setDate}/>
          <button type="button" className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-hover px-3 text-sm hover:bg-accent"
            onClick={() => notes.current?.showModal()}><Pencil size={16} className="shrink-0"/><span className="truncate">{title || memo || "이름 · 메모"}</span></button>
        </div>
        <div className="grid touch-manipulation grid-cols-3 gap-2" role="group" aria-label="숫자 키패드">
          {["1","2","3","4","5","6","7","8","9","00","0","지우기"].map(n =>
            <button type="button" key={n} aria-label={n} onClick={() => update(n === "지우기" ? digits.slice(0, -1) : digits + n)}
              className="grid h-[clamp(44px,6.4dvh,58px)] place-items-center rounded-xl bg-hover text-[22px] font-semibold hover:bg-accent active:bg-primary/20">
              {n === "지우기" ? <Delete size={23}/> : n}
            </button>)}
        </div>
        <button className="action min-h-[54px] text-base" disabled={!digits || pending}>
          {pending ? "저장 중…" : item ? "수정 저장" : income ? "수입 기록하기" : "지출 기록하기"}
        </button>
      </fieldset>
    </form>
    <dialog ref={notes} onClose={() => setSession(n => n + 1)} className="sheet" aria-label="이름과 메모">
      <form key={session} method="dialog" className="space-y-5" onSubmit={event => {
        const values = new FormData(event.currentTarget);
        setCategory(String(values.get("category")));
        setTitle(String(values.get("title")).trim());
        setMemo(String(values.get("memo")).trim());
      }}>
        <h2>이름 · 메모</h2>
        <label>거래명<input name="title" maxLength={100} defaultValue={title} placeholder={category}/></label>
        <Select key={category} name="category" label="카테고리" defaultValue={category} options={categories.map(value => ({ value, label: value }))}/>
        <label>메모<input name="memo" maxLength={500} defaultValue={memo} placeholder="선택 입력"/></label>
        <div className="flex justify-end gap-5">
          <button type="button" onClick={() => notes.current?.close()}>취소</button>
          <button className="action">적용</button>
        </div>
      </form>
    </dialog>
    <dialog ref={favorites} className="sheet" aria-label="자주 쓰는 거래">
      <div className="flex items-center justify-between"><h2>자주 쓰는 거래</h2>
        <button type="button" className="icon" aria-label="닫기" onClick={() => favorites.current?.close()}><X/></button>
      </div>
      {!frequent.length && <p className="hint">{previewStatus === "loading" ? "자주 쓰는 거래를 확인하고 있어요." :
        previewStatus === "error" ? "거래를 불러오지 못했어요." : "지출을 기록하면 여기에 표시돼요."}</p>}
      {frequent.map(({ row }) => <button type="button" key={row.id} className="flex w-full items-center gap-3 rounded-xl text-left hover:bg-hover"
        onClick={() => {
          setTitle(row.title);
          setIncome(false);
          setCategory(row.category);
          update(String(-row.amount));
          favorites.current?.close();
        }}>
        <CategoryIcon name={row.category}/><span className="min-w-0 flex-1 truncate">{row.title}</span><strong className="max-w-1/2 break-all">{won(-row.amount)}</strong>
      </button>)}
    </dialog>
  </>;
}
