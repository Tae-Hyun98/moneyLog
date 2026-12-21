import { isSample } from "@/lib/demo";
import Link from "next/link";
import { monthLink } from "@/lib/calendar";
import { ChevronRight, Utensils, TrainFront, House, ShoppingBag, Wallet, ReceiptText, type LucideIcon } from "lucide-react";
import type { Transaction } from "@/types/transaction";
import { SignedAmount } from "@/components/ui/signed-amount";

const icons: Record<string, LucideIcon> = {
  식비: Utensils, 교통: TrainFront, 주거: House, 쇼핑: ShoppingBag, 급여: Wallet, 부수입: Wallet,
};

export function TransactionList({ rows, today }: { rows: Transaction[]; today?: string }) {
  if (!rows.length) return <p className="hint py-12 text-center">조건에 맞는 거래가 없습니다.</p>;

  if (today) return <ul className="divide-y [--income:var(--primary)]">
    {rows.map(({ id, title, date, category, amount, fixed_expense_id }) => {
      const Icon = icons[category] ?? ReceiptText;
      const days = (Date.parse(today) - Date.parse(date)) / 86400000;
      return <li key={id}>
        <Link href={monthLink(`/transactions/${id}/edit`, date.slice(0, 7))}
          className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-4 hover:bg-hover">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-background text-muted-foreground"><Icon size={19} aria-hidden/></span>
          <div className="min-w-0 flex-1">
            <p className="break-all font-semibold">{title}{fixed_expense_id && <small className="ml-2 rounded bg-accent px-1.5 py-0.5 text-xs text-primary">고정비</small>}{isSample(id) && <small className="ml-2 text-muted-foreground">예시</small>}</p>
            <p className="hint mt-1"><time dateTime={date}>{days === 0 ? "오늘" : days === 1 ? "어제" : date.slice(5).replace("-", ".")}</time> · {category}</p>
          </div>
          <strong className="max-w-[46%] break-all text-right font-semibold"><SignedAmount value={amount}/></strong>
        </Link>
      </li>;
    })}
  </ul>;

  return (
    <ul className="divide-y">
      {rows.map(({ id, title, date, category, amount, fixed_expense_id }) => (
        <li key={id}>
          <Link
            href={monthLink(`/transactions/${id}/edit`, date.slice(0, 7))}
            className="group -mx-3 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-md px-3 py-3.5 hover:bg-hover active:bg-accent sm:grid-cols-[6rem_minmax(0,1fr)_4rem_auto_1rem]"
          >
            <time dateTime={date} className="col-start-1 row-start-2 text-xs text-muted-foreground sm:row-start-1 sm:text-sm">
              {date.replaceAll("-", ".")}
            </time>
            <span className="min-w-0 break-all col-span-2 col-start-1 row-start-1 text-[15px] font-medium sm:col-span-1 sm:col-start-2">{title}{fixed_expense_id && <small className="ml-2 rounded bg-accent px-1.5 py-0.5 text-xs text-primary">고정비</small>}{isSample(id) && <small className="ml-2 text-xs text-muted-foreground">예시</small>}</span>
            <span className="col-start-2 row-start-2 text-xs text-muted-foreground sm:col-start-3 sm:row-start-1 sm:text-sm">
              {category}
            </span>
            <strong className="max-w-[32vw] break-all col-start-3 row-span-2 row-start-1 text-right text-[15px] font-semibold sm:col-start-4 sm:row-span-1">
              <SignedAmount value={amount}/>
            </strong>
            <ChevronRight className="hidden text-muted-foreground opacity-50 group-hover:opacity-100 sm:block" size={15}/>
          </Link>
        </li>
      ))}
    </ul>
  );
}
