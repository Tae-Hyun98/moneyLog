"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { changeTransaction } from "@/app/(dashboard)/transactions/actions";
import { Summary } from "@/components/dashboard/summary";
import { Trend } from "@/components/statistics/trend";
import { Breakdown } from "@/components/statistics/breakdown";
import { Card } from "@/components/ui/card";
import { demoKey, isSample, readDemo, type Demo } from "@/lib/demo";
import { summarize } from "@/lib/ledger";
import type { Transaction } from "@/types/transaction";
import { TransactionBrowser } from "./browser";
import { Editor } from "./editor";
import { TransactionList } from "./list";

export type Screen = "dashboard" | "statistics" | "list" | "edit" | "new";
type Props = { view: Screen; today: string; rows: Transaction[] | null; id?: string };

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(demoKey, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(demoKey, refresh);
  };
}

function snapshot() {
  try { return localStorage.getItem(demoKey); }
  catch { return false; }
}

export function LedgerView(props: Props) {
  if (props.rows !== null) return <Content {...props} entries={props.rows} save={changeTransaction}/>;
  return <DemoLedger {...props}/>;
}

function DemoLedger(props: Props) {
  const raw = useSyncExternalStore<string | null | false | undefined>(subscribe, snapshot, () => undefined);
  const [error, setError] = useState("");
  if (raw === undefined) return <p role="status">거래를 불러오는 중입니다.</p>;
  let demo: Demo;
  try {
    if (raw === false) throw new Error();
    demo = readDemo(raw, props.today);
  } catch {
    return <Card role="alert">브라우저의 거래 내역을 읽을 수 없습니다. 저장소 접근 권한을 확인해 주세요. 기존 데이터는 변경되지 않았습니다.</Card>;
  }

  function write(next: Demo) {
    try {
      if (snapshot() !== raw) return "다른 창에서 거래가 변경되었습니다. 새로고침 후 다시 시도해 주세요.";
      localStorage.setItem(demoKey, JSON.stringify(next));
      window.dispatchEvent(new Event(demoKey));
      return null;
    } catch {
      return "저장하지 못했습니다. 브라우저 저장 공간과 권한을 확인해 주세요.";
    }
  }

  const save: typeof changeTransaction = async (id, entry) => {
    const rows = [...demo.rows];
    if (id) {
      const index = rows.findIndex(row => row.id === id);
      if (index < 0) return "이미 삭제된 거래입니다.";
      if (entry) rows[index] = { id, ...entry };
      else rows.splice(index, 1);
    } else if (entry) {
      rows.unshift({ id: crypto.randomUUID(), ...entry });
    }
    return write({ ...demo, rows });
  };
  const entries = demo.rows.filter(row => demo.showSamples || !isSample(row.id))
    .sort((a, b) => b.date.localeCompare(a.date));

  return <>
    {props.view !== "edit" && props.view !== "new" && (
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>데모 거래는 이 브라우저에만 저장됩니다.</span>
        <label className="flex cursor-pointer items-center">
          <input type="checkbox" className="size-4 accent-primary" checked={demo.showSamples}
            onChange={e => setError(write({ ...demo, showSamples: e.target.checked }) ?? "")}/>
          예시 거래 포함
        </label>
        {error && <p role="alert" className="text-expense">{error}</p>}
      </div>
    )}
    <Content {...props} entries={entries} save={save}/>
  </>;
}

function Content({ view, today, entries, id, save, rows }: Props & {
  entries: Transaction[]; save: typeof changeTransaction;
}) {
  if (view === "list") return <Card><TransactionBrowser transactions={entries}/></Card>;
  if (view === "new" || view === "edit") {
    const item = entries.find(row => row.id === id);
    if (view === "edit" && !item) {
      return <Card>거래를 찾을 수 없습니다. <Link className="text-link" href="/transactions">목록으로</Link></Card>;
    }
    return <Editor key={id ?? "new"} today={today} item={item} demo={rows === null} save={save}/>;
  }

  const totals = summarize(entries, today);
  const dashboard = view === "dashboard";
  return <>
    {dashboard && <Summary month={today.slice(0, 7)} income={totals.income} expense={totals.expense}/>}
    <section className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
      <Trend today={today} months={totals.months}/>
      <Breakdown expense={totals.expense} breakdown={totals.breakdown}/>
    </section>
    {dashboard && <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2>이번 달 최근 거래</h2><Link className="text-link text-[13px]" href="/transactions">전체 보기</Link>
      </div>
      <TransactionList rows={entries.filter(t => t.date.startsWith(today.slice(0, 7))).slice(0, 5)}/>
    </Card>}
  </>;
}
