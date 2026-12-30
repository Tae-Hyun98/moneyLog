"use client";

import { useSearchParams } from "next/navigation";
import { validMonth } from "@/lib/calendar";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { BudgetOwner } from "@/components/budget/owner";
import { periods, transactionsQuery, updateTransactions } from "@/lib/ledger-queries";
import { CalendarClock, ChevronRight } from "lucide-react";
import { won } from "@/lib/money";
import Link from "next/link";
import { CloseTransaction, OpenTransaction } from "./trigger";
import { TransactionDialog } from "./transaction-dialog";
import { lazy, Suspense, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { changeTransaction, deleteTransactions } from "@/app/(dashboard)/transactions/actions";
import { expenseError, planKey, type FixedExpense } from "@/lib/monthly-plan";
import { dashboardMetrics } from "@/lib/dashboard";
import { Card } from "@/components/ui/card";
import { LoadingDots, LoadingPanel, LoadingToolbar } from "@/components/ui/loading";
import { useMinimumLoading } from "@/components/ui/use-minimum-loading";
import { Title } from "@/components/layout/title";
import { demoKey, isSample, readDemo, type Demo } from "@/lib/demo";
import { useDemoReady } from "./use-demo-ready";
import { summarize } from "@/lib/ledger";
import type { DeleteTransactions, SaveTransaction, Transaction } from "@/types/transaction";
import { Editor } from "./editor";

// 설정과 빠른 기록에서는 다른 화면의 코드가 필요하지 않다.
const screens = {
  dashboard: () => import("@/components/dashboard/dashboard"),
  scheduled: () => import("@/components/dashboard/outlook"),
  statistics: () => import("@/components/statistics/statistics"),
  list: () => import("./browser"),
};
const Dashboard = lazy(async () => ({ default: (await screens.dashboard()).Dashboard }));
const Schedule = lazy(async () => ({ default: (await screens.scheduled()).Schedule }));
const Statistics = lazy(async () => ({ default: (await screens.statistics()).Statistics }));
const TransactionBrowser = lazy(async () => ({ default: (await screens.list()).TransactionBrowser }));

export type Screen = "dashboard" | "statistics" | "list" | "edit" | "new" | "scheduled" | "manage";
type Props = { previewStatus?: "loading" | "error"; view: Screen; title?: string; today: string; month: string; date: string; rows: Transaction[] | null; id?: string; expenses: FixedExpense[] | null };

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

type ViewProps = Omit<Props, "rows" | "expenses"> & { initial?: import("@/lib/ledger-queries").InitialPeriod };

export function CachedLedger(props: ViewProps) {
  return props.title ? <MonthlyLedger {...props}/> : <LedgerSource {...props}/>;
}

function MonthlyLedger(props: ViewProps) {
  const selected = useSearchParams().get("month");
  const current = props.today.slice(0, 7);
  const month = validMonth(selected) && selected <= current ? selected : current;
  return <LedgerSource {...props} month={month}/>;
}

function LedgerSource(props: ViewProps) {
  const account = useContext(BudgetOwner);
  const view = props.view;
  useEffect(() => {
    // 데이터 대기 중에 해당 화면도 준비한다. 실제 로딩 오류는 렌더링 시 오류 경계에서 처리한다.
    if (view === "dashboard" || view === "list" || view === "statistics" || view === "scheduled") {
      void screens[view]().catch(() => {});
    }
  }, [view]);
  if (!account) return <DemoLedger {...props} rows={null} expenses={null}/>;
  return <AccountLedger {...props} account={account}/>;
}

function AccountLedger({ account, ...props }: ViewProps & {
  account: NonNullable<React.ContextType<typeof BudgetOwner>>;
}) {
  const { view, today, month } = props;
  const current = today.slice(0, 7);
  const needsRows = view !== "manage" || !!account.expenses?.some(item => !item.month || item.month === current);
  const ends = needsRows ? periods(current, view === "new" ? current : month, view === "statistics") : [];
  const results = useQueries({ queries: ends.map(end => transactionsQuery(account.owner, end, props.initial)) });
  const missing = results.some(result => !result.data);
  const failed = results.some(result => result.isError);
  const waitingForSettings = account.values === "loading" && (view === "dashboard" || view === "scheduled");
  const loading = useMinimumLoading(missing || waitingForSettings,
    view === "new" || view === "manage" ? null : view + month);
  const [initialized, setInitialized] = useState(!loading);
  useEffect(() => {
    if (!loading || failed) setInitialized(true);
  }, [loading, failed]);
  const toolbar = props.title && (initialized || !loading || failed
    ? <Title title={props.title} month={month} current={current} today={today}/>
    : <LoadingToolbar home={view === "dashboard"}/>);
  if (view === "manage" && (missing || account.values === "loading")) return <ScheduleLink loading={!failed}/>;
  if (view !== "new" && missing && failed) return <>{toolbar}<Card role="alert">
    거래를 불러오지 못했습니다. <button className="text-link" onClick={() => {
      for (const result of results) if (result.isError) void result.refetch();
    }}>다시 시도</button>
  </Card></>;
  if (loading) return <>{toolbar}<LoadingPanel view={view} past={month < current}/></>;
  const rows = results.length === 1 ? results[0].data ?? [] : results.flatMap(result => result.data ?? []);
  return <>
    {toolbar}
    {failed && view !== "new" && <p role="alert">동기화하지 못해 이전 거래를 표시하고 있어요.</p>}
    <LedgerView {...props} rows={rows} expenses={missing ? null : account.expenses}
      previewStatus={failed ? "error" : missing || account.values === "loading" ? "loading" : undefined}/>
  </>;
}

export function LedgerView(props: Props) {
  const client = useQueryClient();
  const account = useContext(BudgetOwner);
  const save: SaveTransaction = async (id, entry, payment) => {
    if (!account) return "로그인 상태를 확인해 주세요.";
    const result = await changeTransaction(id, entry, payment);
    if (typeof result === "string") {
      void client.invalidateQueries({ queryKey: ["transactions", account.owner] });
      return result;
    }
    await updateTransactions(client, account.owner, result, entry === null);
    return null;
  };
  const remove: DeleteTransactions = async (ids, period) => {
    if (!account) return "로그인 상태를 확인해 주세요.";
    const filter = { queryKey: ["transactions", account.owner] };
    try {
      const message = await deleteTransactions(ids, period);
      if (message) {
        await client.invalidateQueries(filter);
        return message;
      }
      const deleted = new Set(ids);
      for (const [queryKey, rows] of client.getQueriesData<Transaction[]>(filter)) {
        if (!rows?.some(row => deleted.has(row.id))) continue;
        await client.cancelQueries({ queryKey, exact: true });
        client.setQueryData<Transaction[]>(queryKey, current => current?.filter(row => !deleted.has(row.id)));
      }
      return null;
    } catch {
      await client.invalidateQueries(filter);
      return "삭제 결과를 확인하지 못했어요. 남은 거래를 확인해 주세요.";
    }
  };
  if (props.rows !== null) return <Content {...props} entries={props.rows} save={save} remove={remove}/>;
  return <DemoLedger {...props}/>;
}

function DemoLedger(props: Props) {
  const close = useContext(CloseTransaction);
  const ready = useDemoReady();
  const raw = useSyncExternalStore<string | null | false | undefined>(subscribe, snapshot, () => undefined);
  const plan = useSyncExternalStore(subscribe, () => snapshot(planKey), () => null);
  const [error, setError] = useState("");
  const pending = (!ready && !close) || raw === undefined;
  const loading = useMinimumLoading(pending,
    close || props.view === "new" || props.view === "manage" ? null : props.view + props.month);
  if (pending && props.view === "manage") return <ScheduleLink loading/>;
  if (pending || loading) return <LoadingPanel view={props.view} toolbar={!!props.title} modal={!!close}
    past={props.month < props.today.slice(0, 7)}/>;
  let demo: Demo;
  try {
    if (raw === false) throw new Error();
    demo = readDemo(raw, props.today);
  } catch {
    return <Card role="alert">브라우저의 거래 내역을 읽을 수 없습니다. 저장소 접근 권한을 확인해 주세요. 기존 데이터는 변경되지 않았습니다.
      {close && <button type="button" className="text-link" onClick={close}>닫기</button>}</Card>;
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

  const save: SaveTransaction = async (id, entry, payment) => {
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
  const remove: DeleteTransactions = async (ids, period) => {
    const deleted = new Set(ids);
    const rows = demo.rows.filter(row => !deleted.has(row.id) || !row.date.startsWith(period));
    if (demo.rows.length - rows.length !== ids.length) return "거래가 변경됐어요. 다시 선택해 주세요.";
    return write({ ...demo, rows });
  };

  let expenses: FixedExpense[] | null = null;
  try {
    const items = typeof plan === "string" ? JSON.parse(plan).expenses : [];
    if (plan !== false && !expenseError(items)) expenses = items;
  } catch { /* 고정비를 읽지 못해도 거래 내역은 표시합니다. */ }
  return <>
    {props.title && <Title today={props.today} title={props.title} month={props.month} current={props.today.slice(0, 7)}/>}
    <Content {...props} expenses={expenses} entries={entries} save={save} remove={remove}/>
    {props.view !== "manage" && props.view !== "edit" && props.view !== "new" && (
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
  </>;
}

type ContentProps = Props & {
  entries: Transaction[]; save: SaveTransaction; remove: DeleteTransactions;
};

function Content(props: ContentProps) {
  const { today, month, entries, rows, expenses, save } = props;
  const open = useContext(OpenTransaction);
  const [detailId, setDetailId] = useState<string>();
  // 상세는 이 화면이 이미 읽은 거래만 참조한다. 저장 후 갱신된 목록도 그대로 반영한다.
  const item = detailId ? entries.find(row => row.id === detailId) : undefined;
  return <OpenTransaction value={target => {
    if (target.id) setDetailId(target.id);
    else open?.(target);
  }}>
    <Suspense fallback={<LoadingPanel view={props.view} past={month < today.slice(0, 7)}/>}>
      <LedgerBody key={props.view === "statistics" ? "statistics" : month} {...props}/>
    </Suspense>
    {item && <TransactionDialog key={item.id} detail close={() => setDetailId(undefined)}>
      <Editor item={item} entries={entries} today={today} month={item.date.slice(0, 7)}
        initialDate={item.date} expenses={expenses} demo={rows === null} save={save}
        loadOnEdit={rows !== null && (!expenses || !today.startsWith(month))}/>
    </TransactionDialog>}
  </OpenTransaction>;
}

function ScheduleLink({ reserved, loading }: { reserved?: number; loading?: boolean }) {
  return <Link className="menu-row" href="/scheduled">
    <span className="bg-violet-500/10 text-violet-600 dark:text-violet-300"><CalendarClock/></span>
    <div className="min-w-0 flex-1">월 고정지출<p className="hint text-xs font-normal">고정비와 한 번만 쓸 돈</p></div>
    <span className="hint flex max-w-[45%] items-center gap-1 break-all">{loading ? <LoadingDots/> : reserved === undefined ? "일정 보기" : won(reserved)}<ChevronRight className="shrink-0"/></span>
  </Link>;
}

function LedgerBody({ previewStatus, view, today, month, date, entries, id, save, remove, rows, expenses }: ContentProps) {
  const close = useContext(CloseTransaction);
  if (view === "manage") return <ScheduleLink reserved={expenses ? dashboardMetrics(entries, expenses, today, null).reserved : undefined}/>;
  if (view === "scheduled") return expenses
    ? <Schedule metrics={dashboardMetrics(entries, expenses, today, null)} expense={summarize(entries, today).expense} today={today} save={save}/>
    : <p role="alert">일정을 불러오지 못했습니다. 다시 시도해 주세요.</p>;
  if (view === "list") return <div className="surface"><TransactionBrowser transactions={entries.filter(row => row.date.startsWith(month))}
    today={today} month={month} remove={remove}/></div>;
  if (view === "new" || view === "edit") {
    const item = entries.find(row => row.id === id);
    if (view === "edit" && !item) {
      return <Card>거래를 찾을 수 없습니다. {close ? <button className="text-link" onClick={close}>닫기</button> : <Link className="text-link" href="/transactions">목록으로</Link>}</Card>;
    }
    return <Editor previewStatus={previewStatus} entries={entries} expenses={expenses} initialDate={date} key={id ?? "new"} today={today} month={item?.date.slice(0, 7) ?? month} item={item} demo={rows === null} save={save}/>;
  }

  const totals = summarize(entries, month);
  if (view === "dashboard") {
    return <Dashboard demo={rows === null} today={today} rows={entries} expenses={expenses} totals={totals}/>;
  }
  return <Statistics totals={totals} today={today}/>;
}
