"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { isSample } from "@/lib/demo";
import { transactionCsv } from "@/lib/transaction-csv";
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
  const [downloadError, setDownloadError] = useState(false);
  function setDate(next: string) {
    const url = monthLink("/transactions", next ? next.slice(0, 7) : month);
    router.replace(next ? url + "&date=" + next : url, { scroll: false });
  }
  const rows = transactions.filter(t =>
    (t.title.includes(query.trim()) || t.memo.includes(query.trim())) && (!date || t.date === date) &&
    (!category || category === t.category) &&
    (!type || (type === "수입") === (t.amount > 0))
  );
  function download() {
    setDownloadError(false);
    try {
      const file = new Blob([transactionCsv(rows, isSample)], { type: "text/csv;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = `MoneyLog_거래내역_${date || month}.csv`;
      try {
        link.click();
      } finally {
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      }
    } catch {
      setDownloadError(true);
    }
  }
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
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b pb-3">
      <span className="hint mr-auto">{rows.length}건</span>
      <button className="text-link py-1 text-[13px]" onClick={()=>{setQuery(""); setDate(""); setType(""); setCategory("");}}>필터 초기화</button>
      <button type="button" disabled={!rows.length} onClick={download}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-semibold enabled:hover:bg-hover disabled:opacity-45">
        <Download size={16} aria-hidden/>CSV 저장
      </button>
    </div>
    {downloadError && <p role="alert" className="mt-3 text-expense">CSV 파일을 만들지 못했습니다. 다시 시도해 주세요.</p>}
    <TransactionList rows={rows}/>
  </>;
}
