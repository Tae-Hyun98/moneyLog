import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Transaction } from "@/types/transaction";
import { SignedAmount } from "@/components/ui/signed-amount";

export function TransactionList({ rows }: { rows: Transaction[] }) {
  if (!rows.length) return <p className="hint py-12 text-center">조건에 맞는 거래가 없습니다.</p>;

  return (
    <ul className="divide-y">
      {rows.map(({ id, title, date, category, amount }) => (
        <li key={id}>
          <Link
            href={`/transactions/${id}/edit`}
            className="group -mx-3 grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-0.5 rounded-md px-3 py-3.5 hover:bg-hover active:bg-accent sm:grid-cols-[5rem_1fr_6rem_8rem_1rem]"
          >
            <time dateTime={date} className="col-start-1 row-start-2 text-xs text-muted-foreground sm:row-start-1 sm:text-sm">
              {date.slice(5).replace("-", ".")}
            </time>
            <span className="col-span-2 col-start-1 row-start-1 text-[15px] font-medium sm:col-span-1 sm:col-start-2">{title}</span>
            <span className="col-start-2 row-start-2 text-xs text-muted-foreground sm:col-start-3 sm:row-start-1 sm:text-sm">
              {category}
            </span>
            <strong className="col-start-3 row-span-2 row-start-1 text-right text-[15px] font-semibold sm:col-start-4 sm:row-span-1">
              <SignedAmount value={amount}/>
            </strong>
            <ChevronRight className="hidden text-muted-foreground opacity-50 group-hover:opacity-100 sm:block" size={15}/>
          </Link>
        </li>
      ))}
    </ul>
  );
}
