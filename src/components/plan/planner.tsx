"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { planQuery, refreshSettings } from "@/lib/ledger-queries";
import { BudgetOwner } from "@/components/budget/owner";
import { useContext, useEffect, useRef, useState, type FormEvent } from "react";
import { LoadingPanel } from "@/components/ui/loading";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, Plus, Pencil } from "lucide-react";
import { savePlan } from "@/app/(dashboard)/plan/actions";
import { AmountInput } from "@/components/ui/amount-input";
import { Card } from "@/components/ui/card";
import { upgradeDemoPayments } from "@/lib/demo";
import { won } from "@/lib/money";
import { ExpenseDialog } from "./expense-dialog";
import { emptyPlan, planError, planKey as demoKey, type MonthlyPlan } from "@/lib/monthly-plan";
import { PlanResult } from "./result";

const fields = [
  ["gross", "세전 월급 (원)", "예) 3,000,000"],
  ["exempt", "비과세액 (월급에 포함)", "예) 식대 200,000"],
  ["income_tax", "소득세", "명세서 금액"],
  ["local_tax", "지방소득세", "명세서 금액"],
  ["other", "기타 공제액", "0"],
] as const;

function amount(raw: string) {
  return /^(?:\d+|\d{1,3}(?:,\d{3})+)?$/.test(raw) ? Number(raw.replaceAll(",", "")) : NaN;
}

type Props = { month: string; demo: boolean; initial: MonthlyPlan; revision: string | null };

export function CachedPlanner({ month }: { month: string }) {
  const owner = useContext(BudgetOwner)?.owner;
  const { data, isError, refetch } = useQuery(planQuery(owner ?? ""));
  if (!owner) return <Planner month={month} demo initial={emptyPlan} revision={null}/>;
  if (!data && isError) return <p role="alert">급여와 고정비를 불러오지 못했어요. <button className="text-link" onClick={() => void refetch()}>다시 시도</button></p>;
  if (!data) return <LoadingPanel view="plan"/>;
  return <PlanForm month={month} demo={false} initial={data.plan} revision={data.revision}/>;
}

function Planner(props: Props) {
  const [local, setLocal] = useState<{ plan: MonthlyPlan; raw: string | null } | "error">();
  useEffect(() => {
    if (!props.demo) return;
    try {
      upgradeDemoPayments();
      const raw = localStorage.getItem(demoKey);
      const plan = raw === null ? props.initial : JSON.parse(raw);
      setLocal(planError(plan) ? "error" : { plan, raw });
    } catch { setLocal("error"); }
  }, [props.demo, props.initial]);

  if (!props.demo) return <PlanForm {...props}/>;
  if (!local) return <LoadingPanel view="plan"/>;
  if (local === "error") return <p role="alert">브라우저의 저장 데이터를 읽지 못했습니다. 기존 값은 변경하지 않았습니다.</p>;
  return <PlanForm month={props.month} demo initial={local.plan} revision={local.raw}/>;
}

function PlanForm({ initial, demo, revision, month }: Props) {
  const client = useQueryClient();
  const owner = useContext(BudgetOwner)?.owner;
  const query = useSearchParams();
  const [salary, setSalary] = useState(query.get("section") === "salary");
  const [pay, setPay] = useState(initial);
  const [rows, setRows] = useState(() => initial.expenses);
  const [editing, setEditing] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const previous = useRef(revision);
  const [fieldVersion, setFieldVersion] = useState(revision);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [problem, setProblem] = useState("");
  const plan = { ...pay, expenses: rows.map(({ id, title, amount, day, month }) => ({ id, title: title.trim(), amount, day, month })) };
  const error = planError(plan);

  // 다른 기기에서 저장한 계획은 편집 중인 초안을 덮어쓰지 않는다.
  useEffect(() => {
    if (demo || pending || dirty || editing !== null || revision === previous.current) return;
    previous.current = revision;
    setFieldVersion(revision);
    setRows(initial.expenses);
    setPay(initial);
    setNotice("");
  }, [demo, pending, dirty, editing, revision, initial]);

  function changed() {
    setDirty(true);
    setNotice("");
    setProblem("");
  }

  function renderField([key, label, placeholder]: typeof fields[number]) {
    const tax = key === "income_tax" || key === "local_tax";
    return <label key={key} className="min-w-0">{label}
      <AmountInput placeholder={placeholder} maxLength={15}
        key={fieldVersion ?? "default"}
        defaultValue={!tax && !pay[key] ? "" : pay[key]?.toLocaleString("ko-KR") ?? ""}
        onChange={e => {
          const raw = e.currentTarget.value;
          const value = !raw && tax ? null : amount(raw);
          setPay(prev => ({ ...prev, [key]: value }));
        }}/>
    </label>;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || error || !dirty) return;
    setProblem("");
    setNotice("");
    setPending(true);
    try {
      if (demo) {
        if (localStorage.getItem(demoKey) !== previous.current) {
          setProblem("다른 창에서 변경했습니다. 새로고침 후 다시 확인해 주세요.");
          return;
        }
        const raw = JSON.stringify(plan);
        localStorage.setItem(demoKey, raw);
        window.dispatchEvent(new Event(demoKey));
        previous.current = raw;
      } else {
        const result = await savePlan(plan, previous.current);
        if (result.error) return setProblem(result.error);
        previous.current = result.revision ?? null;
        if (owner) {
          const key = planQuery(owner).queryKey;
          await client.cancelQueries({ queryKey: key });
          client.setQueryData(key, { owner, plan, revision: previous.current });
          await refreshSettings(client);
        }
      }
      setDirty(false);
      setNotice(demo ? "이 브라우저에 저장했습니다." : "계정에 저장했습니다.");
    } catch {
      setProblem("저장하지 못했습니다. 연결 상태와 저장 권한을 확인해 주세요.");
    } finally {
      setPending(false);
    }
  }

  return <>
    <div>
      <h1 className="flex items-center gap-2">
        <Link className="icon -ml-2" href={salary ? "/settings" : "/scheduled"} aria-label="뒤로"><ChevronLeft/></Link>
        <span className="lg:hidden">{salary ? "급여 계산" : "월 고정지출"}</span><span className="hidden lg:inline">지출 계획과 급여</span>
      </h1>
      <p className="hint mt-2">{salary ? "실수령액을 미리 계산해요. 수입은 따로 기록해 주세요." : "일정을 저장한 뒤 결제 완료를 누르면 지출로 기록돼요."}</p>
    </div>
    <div className="tabs lg:hidden" role="group" aria-label="계획 선택">
      <button type="button" aria-pressed={!salary} onClick={() => setSalary(false)}>지출 일정</button>
      <button type="button" aria-pressed={salary} onClick={() => setSalary(true)}>급여 계산</button>
    </div>
    <form onSubmit={submit} onChange={changed} className="grid items-start gap-5 md:gap-6 lg:grid-cols-2">
      <fieldset disabled={pending} className={salary ? "hidden min-w-0 lg:block" : "min-w-0"}>
        <Card className="rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>월 고정지출 <span className="ml-1 text-sm text-muted-foreground">{rows.length}건</span></h2>
            <button type="button" disabled={rows.length >= 100} className="text-link gap-1 py-2 disabled:opacity-50"
              onClick={() => setEditing(rows.length)}><Plus className="inline" size={16}/>일정 추가</button>
          </div>
          {rows.length ? <>
            <p className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-background p-4">
              이번 달 합계 <strong className="break-all text-xl">{won(rows.filter(row => !row.month || row.month === month).reduce((sum, row) => sum - row.amount, 0))}</strong>
            </p>
            <ul className="mt-2 divide-y">
              {rows.map((row, index) => <li key={row.id}>
                <button type="button" className="flex w-full items-center gap-3 rounded-lg py-4 text-left hover:bg-hover"
                  aria-label={row.title + " 수정, " + won(-row.amount) + (row.day ? ", " + (row.month ?? "매월") + " " + row.day + "일" : ", 일자 미정")}
                  onClick={() => setEditing(index)}>
                  <span className="min-w-0 flex-1 break-all font-semibold">{row.title}
                    <span className="hint mt-1 block font-normal">{row.month ? row.month + " 한 번만 · " : "매월 "}{row.day ? row.day + "일" : "일자 미정"}</span>
                  </span>
                  <span className="max-w-[50%] break-all text-right font-semibold">{won(-row.amount)}</span>
                  <Pencil aria-hidden size={16} className="shrink-0 text-muted-foreground"/>
                </button>
              </li>)}
            </ul>
          </> : <p className="hint mt-4 rounded-xl bg-background p-5 leading-relaxed">정기 결제나 이번 달에 한 번만 나갈 돈을 추가하세요.</p>}
        </Card>
      </fieldset>
      <fieldset id="salary" disabled={pending} className={"min-w-0 space-y-5 md:space-y-6 " + (salary ? "" : "hidden lg:block")}>
        {!error && <PlanResult plan={plan}/>}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2>월 급여</h2><span className="hint">선택 입력</span>
          </div>
          <p className="hint mt-2">월급을 입력하면 보험료를 자동으로 계산해요.</p>
          <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">
            {fields.slice(0, 2).map(renderField)}
          </div>
          <details className="mt-5 border-t pt-3" open={initial.income_tax !== null || initial.local_tax !== null || initial.other > 0}>
            <summary className="cursor-pointer py-2 font-semibold">세금 및 기타 공제액 입력</summary>
            <p className="hint my-3">명세서의 세금을 입력하세요. 빈칸은 계산에서 제외하며 면세라면 0을 입력하세요.</p>
            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">{fields.slice(2).map(renderField)}</div>
          </details>
        </Card>
      </fieldset>
      {error && <Card role="alert" className="text-expense lg:col-span-2">{error}</Card>}
      {(dirty || notice || problem) && <div className={`flex flex-col-reverse items-center gap-2 rounded-xl border bg-card p-4 sm:flex-row-reverse sm:justify-between lg:col-span-2 ${dirty && !error ? "sticky bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-10 shadow-md md:bottom-4 [@media(max-height:480px)]:static" : ""}`}>
        {dirty && <button disabled={pending || !!error} className="action w-full sm:w-auto">{pending ? "저장 중…" : "변경 사항 저장"}</button>}
        {problem ? <p role="alert" className="text-expense">{problem}</p> :
          <p className="hint text-center" role="status">{notice || "변경 사항을 저장해 주세요."}</p>}
      </div>}
    </form>
    {editing !== null && <ExpenseDialog month={month} item={rows[editing]} onClose={() => setEditing(null)}
      onApply={item => {
        changed();
        if (!item) setRows(rows.filter((_, index) => index !== editing));
        else if (editing === rows.length) setRows([...rows, { ...item, id: crypto.randomUUID() }]);
        else setRows(rows.map((row, index) => index === editing ? { ...item, id: row.id } : row));
        setEditing(null);
      }}/>}

  </>;
}
