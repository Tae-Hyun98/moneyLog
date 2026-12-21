"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { monthLink } from "@/lib/calendar";
import type { Transaction } from "@/types/transaction";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-picker";
import { Select } from "@/components/ui/select";
import { TransactionList } from "./list";

type Props = { transactions: Transaction[]; today: string; month: string; date: string };

export function TransactionBrowser({ transactions, today, month, date }: Props) {
  const router = useRouter();
  const [query,setQuery] = useState("");
  const [type,setType] = useState("");
  const [category,setCategory] = useState("");
  function setDate(next: string) {
    const url = monthLink("/transactions", next ? next.slice(0, 7) : month);
    router.replace(next ? url + "&date=" + next : url, { scroll: false });
  }
  const rows = transactions.filter(t =>
    (t.title.includes(query.trim()) || t.memo.includes(query.trim())) && (!date || t.date === date) &&
    (!category || category === t.category) &&
    (!type || (type === "수입") === (t.amount > 0))
  );
  return <>
    <div className="mb-5 grid grid-cols-2 gap-3 max-[380px]:[&>input]:col-span-2 max-[380px]:[&>div:first-of-type]:col-span-2 sm:gap-4 xl:grid-cols-4">
      <Input aria-label="거래명 검색" placeholder="거래명·메모 검색" value={query} onChange={e=>setQuery(e.target.value)}/>
      <DatePicker label="거래일" filter today={today} startDate={month === today.slice(0, 7) ? today : month + "-01"} value={date} onChange={setDate}/>
      <Select label="거래 유형" hideLabel value={type} onChange={setType}
        options={[{ value: "", label: "전체 유형" }, { value: "수입", label: "수입" }, { value: "지출", label: "지출" }]}/>
      <Select label="카테고리" hideLabel value={category} onChange={setCategory}
        options={[
          { value: "", label: "전체 카테고리" },
          ...Array.from(new Set(transactions.map(t => t.category)), value => ({ value, label: value })),
        ]}/>
    </div>
    <div className="flex items-center justify-between border-b pb-3"><span className="hint">{rows.length}건</span>
      <button className="text-link py-1 text-[13px]" onClick={()=>{setQuery(""); setDate(""); setType(""); setCategory("");}}>필터 초기화</button>
    </div>
    <TransactionList rows={rows}/>
  </>;
}
