import { isSample } from "@/lib/demo";
import { TransactionTrigger } from "./trigger";
import { ChevronRight } from "lucide-react";
import { CategoryIcon } from "./category-icon";
import type { Transaction } from "@/types/transaction";
import { SignedAmount } from "@/components/ui/signed-amount";

export function TransactionList({ rows, today, filtered, empty, selection }: {
  rows: Transaction[]; today?: string; filtered?: boolean; empty?: string;
  selection?: { ids: Set<string>; toggle: (id: string) => void };
}) {
  if (!rows.length) return <p className="hint py-10 text-center">{empty ?? (filtered ? "조건에 맞는 거래가 없어요." : "이달에 기록한 거래가 없어요.")}</p>;

  return <ul className="divide-y">
    {rows.map(({ id, title, date, category, amount, fixed_expense_id }) => {
      const days = today ? (Date.parse(today) - Date.parse(date)) / 86400000 : null;
      const dateLabel = days === 0 ? "오늘" : days === 1 ? "어제" : date.slice(today ? 5 : 0).replaceAll("-", ".");
      const content = <>
          {selection ? <input type="checkbox" aria-label={date + " " + title + " 선택"}
            className="size-5 shrink-0 accent-primary" checked={selection.ids.has(id)}
            onChange={() => selection.toggle(id)}/> : <CategoryIcon name={category}/>}
          <span className="min-w-20 flex-1">
            <span className="line-clamp-2 break-all font-semibold">{title}</span>
            <span className="hint mt-1 flex flex-wrap items-center gap-x-1.5">
              <time dateTime={date}>{dateLabel}</time> · {category}
              {fixed_expense_id && <small className="rounded bg-accent px-1.5 py-0.5 text-xs text-primary">고정비</small>}
              {isSample(id) && <small className="text-xs">예시</small>}
            </span>
          </span>
          <strong className="ml-auto max-w-[55%] break-all text-right text-base font-semibold"><SignedAmount value={amount}/></strong>
          {!today && <ChevronRight className="hidden text-muted-foreground sm:block" size={16} aria-hidden/>}
      </>;
      const style = "-mx-2 flex w-[calc(100%+1rem)] flex-wrap text-left items-center gap-x-3 gap-y-1 rounded-xl px-2 py-3.5 hover:bg-hover active:bg-accent";
      return <li key={id}>
        {selection ? <label className={style + " cursor-pointer has-checked:bg-accent"}>{content}</label>
          : <TransactionTrigger target={{ id }} className={style}>{content}</TransactionTrigger>}
      </li>;
    })}
  </ul>;
}
