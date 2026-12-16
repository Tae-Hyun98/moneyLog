import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, ChevronRight } from "lucide-react";
import type { Transaction } from "@/types/transaction";
import { won } from "@/lib/demo";

export function TransactionList({ rows }: { rows: Transaction[] }) {
  if (!rows.length) return <p className="hint py-12 text-center">조건에 맞는 거래가 없습니다.</p>;
  return <ul className="divide-y">
    {rows.map(t => {
      const positive = t.amount > 0;
      const Icon = positive ? ArrowDownLeft : ArrowUpRight;
      return <li key={t.id}>
        <Link className="flex items-center gap-3 py-4 hover:bg-background" href={"/transactions/"+t.id+"/edit"}>
          <Icon size={36} className={"shrink-0 rounded-full bg-background p-2 "+(positive?"text-income":"text-expense")}/>
          <span className="flex-1 font-semibold">{t.title}
            <small className="mt-1 block text-xs font-normal text-muted-foreground">{t.date.slice(5).replace("-",".")} · {t.category}</small>
          </span>
          <strong className={positive?"text-income":"text-expense"}>{positive?"+":""}{won(t.amount)}</strong>
          <ChevronRight className="hidden sm:block" size={16}/>
        </Link>
      </li>;
    })}
  </ul>;
}
