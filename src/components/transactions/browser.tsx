"use client";

import { useState } from "react";
import type { Transaction } from "@/types/transaction";
import { Input } from "@/components/ui/input";
import { TransactionList } from "./list";

export function TransactionBrowser({ transactions }: { transactions: Transaction[] }) {
  const [query,setQuery] = useState("");
  const [type,setType] = useState("");
  const [category,setCategory] = useState("");
  const [date,setDate] = useState("");
  const rows = transactions.filter(t =>
    (t.title.includes(query.trim()) || t.memo.includes(query.trim())) && (!date || t.date === date) &&
    (!category || category === t.category) &&
    (!type || (type === "수입") === (t.amount > 0))
  );
  return <>
    <div className="mb-4 grid grid-cols-2 gap-2 xl:grid-cols-4">
      <Input aria-label="거래명 검색" placeholder="거래명·메모 검색" value={query} onChange={e=>setQuery(e.target.value)}/>
      <Input aria-label="거래일" type="date" value={date} onChange={e=>setDate(e.target.value)} className="min-w-0"/>
      <select aria-label="거래 유형" value={type} onChange={e=>setType(e.target.value)}>
        <option value="">전체 유형</option><option>수입</option><option>지출</option>
      </select>
      <select aria-label="카테고리" value={category} onChange={e=>setCategory(e.target.value)}>
        <option value="">전체 카테고리</option>
        {Array.from(new Set(transactions.map(t=>t.category))).map(c=><option key={c}>{c}</option>)}
      </select>
    </div>
    <div className="flex items-center justify-between border-b pb-3"><span className="hint">{rows.length}건</span>
      <button className="text-link py-1 text-[13px]" onClick={()=>{setQuery(""); setDate(""); setType(""); setCategory("");}}>필터 초기화</button>
    </div>
    <TransactionList rows={rows}/>
  </>;
}
