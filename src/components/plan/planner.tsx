"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Plus, Pencil } from "lucide-react";
import { savePlan } from "@/app/(dashboard)/plan/actions";
import { AmountInput } from "@/components/ui/amount-input";
import { Card } from "@/components/ui/card";
import { upgradeDemoPayments } from "@/lib/demo";
import { won } from "@/lib/money";
import { ExpenseDialog } from "./expense-dialog";
import { planError, planKey as demoKey, type MonthlyPlan } from "@/lib/monthly-plan";
import { PlanResult } from "./result";

const fields = [
  ["gross", "세전 월급", "예) 3,000,000"],
  ["exempt", "비과세액 (월급에 포함)", "예) 식대 200,000"],
  ["income_tax", "소득세", "명세서 금액"],
  ["local_tax", "지방소득세", "명세서 금액"],
  ["other", "기타 공제액", "0"],
] as const;

function amount(raw: string) {
  return /^(?:\d+|\d{1,3}(?:,\d{3})+)?$/.test(raw) ? Number(raw.replaceAll(",", "")) : NaN;
}

type Props = { demo: boolean; initial: MonthlyPlan; revision: string | null };

export function Planner(props: Props) {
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
  if (!local) return <p role="status">급여와 고정비를 불러오는 중입니다.</p>;
  if (local === "error") return <p role="alert">브라우저의 저장 데이터를 읽지 못했습니다. 기존 값은 변경하지 않았습니다.</p>;
  return <PlanForm demo initial={local.plan} revision={local.raw}/>;
}

function PlanForm({ initial, demo, revision }: Props) {
  const [pay, setPay] = useState(initial);
  const [rows, setRows] = useState(() => initial.expenses);
  const [editing, setEditing] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const previous = useRef(revision);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [problem, setProblem] = useState("");
  const plan = { ...pay, expenses: rows.map(({ id, title, amount, day }) => ({ id, title: title.trim(), amount, day })) };
  const error = planError(plan);

  function changed() {
    setDirty(true);
    setNotice("");
    setProblem("");
  }

  function renderField([key, label, placeholder]: typeof fields[number]) {
    const tax = key === "income_tax" || key === "local_tax";
    return <label key={key} className="min-w-0">{label}
      <AmountInput placeholder={placeholder} maxLength={15}
        defaultValue={!tax && !initial[key] ? "" : initial[key]?.toLocaleString("ko-KR") ?? ""}
        onChange={e => {
          const raw = e.currentTarget.value;
          const value = !raw && tax ? null : amount(raw);
          setPay(prev => ({ ...prev, [key]: value }));
        }}/>
    </label>;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || error) return;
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
      <h1>급여·고정비</h1>
      <p className="hint mt-2">월급에서 공제액과 고정비를 뺀 금액을 미리 확인하세요. 월 예산과 거래 내역은 그대로 유지됩니다.</p>
    </div>
    <form onSubmit={submit} onChange={changed} className="grid items-start gap-5 md:gap-6 lg:grid-cols-[1.35fr_1fr]">
      <fieldset disabled={pending} className="min-w-0 space-y-5 md:space-y-6">
        <Card className="rounded-2xl">
          <div className="flex items-center justify-between gap-2">
            <h2>월 급여</h2><span className="hint">원 단위</span>
          </div>
          <p className="hint mt-2">보험료는 자동 계산합니다. 고정비만 관리할 때는 월급을 비워 두세요.</p>
          <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">
            {fields.slice(0, 2).map(renderField)}
          </div>
          <details className="mt-5 border-t pt-3" open={initial.income_tax !== null || initial.local_tax !== null || initial.other > 0}>
            <summary className="cursor-pointer py-2 font-semibold">세금 및 기타 공제액 입력</summary>
            <p className="hint my-3">명세서의 세금을 입력하세요. 빈칸은 계산에서 제외하며 면세라면 0을 입력하세요.</p>
            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">{fields.slice(2).map(renderField)}</div>
          </details>
        </Card>
        <Card className="rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>월 고정비 <span className="ml-1 text-sm text-muted-foreground">{rows.length}건</span></h2>
            <button type="button" disabled={rows.length >= 100} className="text-link gap-1 py-2 disabled:opacity-50"
              onClick={() => setEditing(rows.length)}><Plus className="inline" size={16}/>항목 추가</button>
          </div>
          {rows.length ? <>
            <p className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-background p-4">
              매월 합계 <strong className="break-all text-xl">{won(rows.reduce((sum, row) => sum - row.amount, 0))}</strong>
            </p>
            <ul className="mt-2 divide-y">
              {rows.map((row, index) => <li key={row.id}>
                <button type="button" className="flex w-full items-center gap-3 rounded-lg py-4 text-left hover:bg-hover"
                  aria-label={row.title + " 수정, " + won(-row.amount) + (row.day ? ", 매월 " + row.day + "일" : ", 일자 미정")}
                  onClick={() => setEditing(index)}>
                  <span className="min-w-0 flex-1 break-all font-semibold">{row.title}
                    <span className="hint mt-1 block font-normal">{row.day ? "매월 " + row.day + "일" : "일자 미정"}</span>
                  </span>
                  <span className="max-w-[50%] break-all text-right font-semibold">{won(-row.amount)}</span>
                  <Pencil aria-hidden size={16} className="shrink-0 text-muted-foreground"/>
                </button>
              </li>)}
            </ul>
          </> : <p className="hint mt-4 rounded-xl bg-background p-5 leading-relaxed">통신비, OTT 구독료, 월세처럼 매달 나가는 비용을 추가하면 결제일과 합계를 확인할 수 있어요.</p>}
        </Card>
      </fieldset>
      <div className="min-w-0 lg:sticky lg:top-6 lg:self-start">
        {error ? <Card role="alert" className="text-expense">{error}</Card> : <PlanResult plan={plan}/>}
      </div>
      <div className={`flex flex-col-reverse items-center gap-2 rounded-xl border bg-card p-4 sm:flex-row-reverse sm:justify-between lg:col-span-2 ${dirty && !error ? "sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-10 shadow-md md:bottom-4 [@media(max-height:480px)]:static" : ""}`}>
        <button disabled={pending || !!error} className="action w-full sm:w-auto">{pending ? "저장 중…" : "급여·고정비 저장"}</button>
        {problem ? <p role="alert" className="text-expense">{problem}</p> :
          <p className="hint text-center" role="status">{notice || (dirty ? "저장하지 않은 변경 사항이 있습니다." : demo ? "데모는 이 브라우저에만 저장됩니다." : "로그인한 계정에 저장됩니다.")}</p>}
      </div>
    </form>
    {editing !== null && <ExpenseDialog item={rows[editing]} onClose={() => setEditing(null)}
      onApply={item => {
        changed();
        if (!item) setRows(rows.filter((_, index) => index !== editing));
        else if (editing === rows.length) setRows([...rows, { ...item, id: crypto.randomUUID() }]);
        else setRows(rows.map((row, index) => index === editing ? { ...item, id: row.id } : row));
        setEditing(null);
      }}/>}

  </>;
}
