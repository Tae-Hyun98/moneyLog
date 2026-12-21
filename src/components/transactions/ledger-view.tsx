"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { changeTransaction } from "@/app/(dashboard)/transactions/actions";
import { Dashboard } from "@/components/dashboard/dashboard";
import { expenseError, planKey, type FixedExpense } from "@/lib/monthly-plan";
import { Trend } from "@/components/statistics/trend";
import { Breakdown } from "@/components/statistics/breakdown";
import { Card } from "@/components/ui/card";
import { demoKey, isSample, readDemo, upgradeDemoPayments, type Demo } from "@/lib/demo";
import { summarize } from "@/lib/ledger";
import type { Transaction } from "@/types/transaction";
import { TransactionBrowser } from "./browser";
import { Editor } from "./editor";

export type Screen = "dashboard" | "statistics" | "list" | "edit" | "new";
type Props = { view: Screen; today: string; month: string; date: string; rows: Transaction[] | null; id?: string; expenses: FixedExpense[] | null };

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(demoKey, refresh);
  window.addEventListener(planKey, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(demoKey, refresh);
    window.removeEventListener(planKey, refresh);
  };
}

function snapshot(key = demoKey) {
  try { return localStorage.getItem(key); }
  catch { return false; }
}

export function LedgerView(props: Props) {
  if (props.rows !== null) return <Content {...props} entries={props.rows} save={changeTransaction}/>;
  return <DemoLedger {...props}/>;
}

function DemoLedger(props: Props) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      upgradeDemoPayments();
      window.dispatchEvent(new Event(planKey));
    } catch { /* 기존 거래는 계속 조회할 수 있습니다. */ }
    setReady(true);
  }, []);
  const raw = useSyncExternalStore<string | null | false | undefined>(subscribe, snapshot, () => undefined);
  const plan = useSyncExternalStore(subscribe, () => props.view === "dashboard" ? snapshot(planKey) : null, () => null);
  const [error, setError] = useState("");
  if (!ready || raw === undefined) return <p role="status">거래를 불러오는 중입니다.</p>;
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

  const save: typeof changeTransaction = async (id, entry, payment) => {
    const rows = [...demo.rows];
    if (entry?.fixed_expense_id && rows.some(row => row.id !== id &&
      row.fixed_expense_id === entry.fixed_expense_id && row.date.slice(0, 7) === entry.date.slice(0, 7))) {
      return "이미 등록된 결제입니다. 거래 내역을 확인해 주세요.";
    }
    if (id) {
      const index = rows.findIndex(row => row.id === id);
      if (index < 0) return "이미 삭제된 거래입니다.";
      if (payment && rows[index] !== payment) return "거래가 변경되었습니다. 새로고침해 주세요.";
      if (entry) rows[index] = { id, ...entry };
      else rows.splice(index, 1);
    } else if (entry) {
      rows.unshift({ id: crypto.randomUUID(), ...entry });
    }
    return write({ ...demo, rows });
  };
  const entries = demo.rows.filter(row => demo.showSamples || !isSample(row.id))
    .sort((a, b) => b.date.localeCompare(a.date));

  let expenses: FixedExpense[] | null = null;
  try {
    const items = typeof plan === "string" ? JSON.parse(plan).expenses : [];
    if (plan !== false && !expenseError(items)) expenses = items;
  } catch { /* 고정비를 읽지 못해도 거래 내역은 표시합니다. */ }
  return <>
    {props.view !== "edit" && props.view !== "new" && (
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>데모 거래는 이 브라우저에만 저장됩니다.</span>
        <label className="flex cursor-pointer items-center">
          <input type="checkbox" className="size-4 accent-primary" checked={demo.showSamples}
            onChange={e => setError(write({ ...demo, showSamples: e.target.checked }) ?? "")}/>
          예시 거래 포함
        </label>
        {error && <p role="alert" className="text-expense">{error}</p>}
      </div>
    )}
    <Content {...props} expenses={expenses} entries={entries} save={save}/>
  </>;
}

function Content({ view, today, month, date, entries, id, save, rows, expenses }: Props & {
  entries: Transaction[]; save: typeof changeTransaction;
}) {
  if (view === "list") return <Card><TransactionBrowser transactions={entries.filter(row => row.date.startsWith(month))}
    today={today} month={month} date={date}/></Card>;
  if (view === "new" || view === "edit") {
    const item = entries.find(row => row.id === id);
    if (view === "edit" && !item) {
      return <Card>거래를 찾을 수 없습니다. <Link className="text-link" href="/transactions">목록으로</Link></Card>;
    }
    return <Editor key={id ?? "new"} today={today} month={item?.date.slice(0, 7) ?? month} item={item} demo={rows === null} save={save}/>;
  }

  const totals = summarize(entries, month);
  const charts = (
    <section className="grid gap-5 md:gap-6 lg:grid-cols-[1.55fr_1fr]">
      <Trend today={today} months={totals.months}/>
      <Breakdown expense={totals.expense} breakdown={totals.breakdown}/>
    </section>
  );
  return view === "dashboard"
    ? <Dashboard save={save} today={today} rows={entries} expenses={expenses} totals={totals}>{charts}</Dashboard>
    : charts;
}
