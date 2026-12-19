import { isSample } from "@/lib/demo";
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
            className="group -mx-3 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-md px-3 py-3.5 hover:bg-hover active:bg-accent sm:grid-cols-[6rem_minmax(0,1fr)_4rem_auto_1rem]"
          >
            <time dateTime={date} className="col-start-1 row-start-2 text-xs text-muted-foreground sm:row-start-1 sm:text-sm">
              {date.replaceAll("-", ".")}
            </time>
            <span className="min-w-0 break-all col-span-2 col-start-1 row-start-1 text-[15px] font-medium sm:col-span-1 sm:col-start-2">{title}{isSample(id) && <small className="ml-2 text-xs text-muted-foreground">예시</small>}</span>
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
