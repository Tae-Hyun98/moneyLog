"use client";

import { useState } from "react";
import { TransactionTrigger } from "./trigger";
import { useSearchParams } from "next/navigation";
import { Plus, Download, Search, SlidersHorizontal } from "lucide-react";
import { isSample } from "@/lib/demo";
import { transactionCsv } from "@/lib/transaction-csv";
import { calendarMonth } from "@/lib/calendar";
import type { DeleteTransactions, Transaction } from "@/types/transaction";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-picker";
import { Select } from "@/components/ui/select";
import { categories } from "@/lib/ledger";
import { won } from "@/lib/money";
import { DayStrip } from "./day-strip";
import { SelectableList } from "./selectable-list";

type Props = { transactions: Transaction[]; today: string; month: string; remove: DeleteTransactions };

export function TransactionBrowser({ transactions, today, month, remove }: Props) {
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const [downloadError, setDownloadError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const group = params.get("category") ?? "";
  const category = categories.includes(group) ? group : "";
  const kind = params.get("type");
  const type = kind === "income" ? "수입" : kind === "expense" ? "지출" : "";
  const mode = params.get("view");
  const view = mode === "month" ? "월 전체" : mode === "calendar" ? "달력" : "일별";
  const days = calendarMonth(month + "-01").days;
  const picked = params.get("date") ?? "";
  const selected = days.includes(picked) && picked <= today ? picked : today.startsWith(month) ? today : days.at(-1)!;
  const date = view === "월 전체" ? "" : selected;
  const filters = [type, category].filter(Boolean);

  // 같은 월에서는 이미 받은 거래만 다시 걸러서 URL과 선택 상태를 맞춥니다.
  function update(filters: Record<string, string>) {
    const url = new URL(window.location.href);
    url.searchParams.set("month", month);
    for (const [key, value] of Object.entries(filters)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, "", url);
  }

  function setView(next: string) {
    update({ view: next === "월 전체" ? "month" : next === "달력" ? "calendar" : "", date: next === "월 전체" ? "" : selected });
  }

  function setDate(next: string) {
    if (next && !next.startsWith(month)) {
      const query = new URLSearchParams(params);
      query.set("month", next.slice(0, 7));
      query.set("date", next);
      if (view !== "달력") query.delete("view");
      window.history.replaceState(null, "", "/transactions?" + query);
      return;
    }
    update({ date: next, view: !next ? "month" : view === "달력" ? "calendar" : "" });
  }
  const rows = transactions.filter(t =>
    (t.title.includes(query.trim()) || t.memo.includes(query.trim()) || t.category.includes(query.trim())) && (!date || t.date === date) &&
    (!category || category === t.category) &&
    (!type || (type === "수입") === (t.amount > 0))
  );
  const cost = rows.reduce((sum, row) => row.amount < 0 ? sum - row.amount : sum, 0);
  function download() {
    setDownloadError(false);
    try {
      const file = new Blob([transactionCsv(rows, isSample)], { type: "text/csv;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = `WonSnap_거래내역_${date || month}.csv`;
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
    <div className="tabs mb-5" role="group" aria-label="내역 보기 방식">
      {["일별", "달력", "월 전체"].map(label => <button key={label} aria-pressed={view === label}
        onClick={() => setView(label)}>{label}</button>)}
    </div>
    {date && <DayStrip month={month} today={today} selected={selected} calendar={view === "달력"}
      transactions={transactions} onSelect={setDate}/>}
    <div className="mt-5 flex gap-3">
      <div className="relative min-w-0 flex-1">
        <Search size={18} aria-hidden className="pointer-events-none absolute left-3 top-3.5 text-muted-foreground"/>
        <Input className="pl-10" type="search" aria-label="거래명·메모 검색" placeholder="거래명·메모 검색"
          value={query} onChange={e => {
            if (!mode && !picked && !query && e.target.value) setView("월 전체");
            setQuery(e.target.value);
          }}/>
      </div>
      <button type="button" aria-expanded={expanded} aria-controls="ledger-filters" onClick={() => setExpanded(!expanded)}
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border px-3 font-semibold hover:bg-hover aria-expanded:bg-accent aria-expanded:text-primary">
        <SlidersHorizontal size={17} aria-hidden/>필터
      </button>
    </div>
    <div id="ledger-filters" hidden={!expanded} className="mt-3 grid gap-3 sm:grid-cols-3">
      <DatePicker label="거래일" filter today={today} startDate={month === today.slice(0, 7) ? today : month + "-01"} value={date} onChange={setDate}/>
      <Select label="거래 유형" hideLabel value={type} onChange={value => update({ type: value === "수입" ? "income" : value ? "expense" : "" })}
        options={[{ value: "", label: "전체 유형" }, { value: "수입", label: "수입" }, { value: "지출", label: "지출" }]}/>
      <Select label="카테고리" hideLabel value={category} onChange={value => update({ category: value })}
        options={[
          { value: "", label: "전체 카테고리" },
          ...Array.from(new Set(transactions.map(t => t.category)), value => ({ value, label: value })),
        ]}/>
    </div>
    {!expanded && filters.length > 0 && <p className="mt-3 font-medium text-primary">{filters.join(" · ")}</p>}
    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-b pb-3">
      <span className="mr-auto font-semibold" role="status">{date ? Number(date.slice(-2)) + "일" : Number(month.slice(-2)) + "월"} · 거래 {rows.length}건</span>
      {(query || filters.length > 0) && <button className="text-link py-1 text-sm" onClick={() => {
        setQuery(""); update({ date: "", type: "", category: "", view: "month" });
      }}>초기화</button>}
      <button type="button" disabled={!rows.length} onClick={download}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-sm font-medium text-muted-foreground enabled:hover:bg-hover disabled:opacity-45">
        <Download size={16} aria-hidden/>CSV 저장
      </button>
    </div>
    {downloadError && <p role="alert" className="mt-3 text-expense">CSV 파일을 만들지 못했습니다. 다시 시도해 주세요.</p>}
    <SelectableList key={JSON.stringify([month, view, date, type, category, query])} rows={rows} today={today}
      period={date || month} remove={remove} filtered={!!query || filters.length > 0}
      empty={date && !query && !filters.length ? "이날은 아직 기록이 없어요." : undefined}
      add={<TransactionTrigger target={{ month, date }} className="action mt-5 min-h-13 w-full max-md:sticky max-md:bottom-[calc(5.75rem+env(safe-area-inset-bottom))] md:w-auto"><Plus size={18}/>{date ? Number(date.slice(-2)) + "일 지출 기록" : "거래 기록"}</TransactionTrigger>}>
      <h2 className="break-all">{type === "수입" ? "수입 " + won(rows.reduce((sum, row) => sum + row.amount, 0)) : "지출 " + won(cost)}</h2>
      {date !== today && <button className="text-link text-sm" onClick={() => setDate(today)}>오늘</button>}
    </SelectableList>
  </>;
}
