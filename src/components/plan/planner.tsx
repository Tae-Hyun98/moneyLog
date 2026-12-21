"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { savePlan } from "@/app/(dashboard)/plan/actions";
import { AmountInput } from "@/components/ui/amount-input";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { planError, planKey as demoKey, type MonthlyPlan } from "@/lib/monthly-plan";
import { PlanResult } from "./result";

const paymentDays = [
  { value: "", label: "일자 미정" },
  ...Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: (i + 1) + "일" })),
];
const fields = [
  ["gross", "세전 월급", "예) 3,000,000"],
  ["exempt", "월급에 포함된 비과세액", "예) 식대 200,000"],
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
  const [rows, setRows] = useState(() => initial.expenses.map((item, id) => ({ ...item, id })));
  const nextId = useRef(rows.length);
  const previous = useRef(revision);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [problem, setProblem] = useState("");
  const plan = { ...pay, expenses: rows.map(({ title, amount, day }) => ({ title: title.trim(), amount, day })) };
  const error = planError(plan);

  function changed() {
    setNotice("");
    setProblem("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || error) return;
    changed();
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
      <p className="hint mt-2">매달 급여에서 보험료와 고정비를 빼고 남는 금액을 계산합니다. 실제 거래와 월 예산은 변경되지 않습니다.</p>
    </div>
    <form onSubmit={submit} onChange={changed} className="grid items-start gap-5 md:gap-6 lg:grid-cols-[1.35fr_1fr]">
      <fieldset disabled={pending} className="min-w-0 space-y-5 md:space-y-6">
        <Card>
          <h2>월 급여와 공제액</h2>
          <p className="hint mt-1">보험료는 자동 계산합니다. 세금은 명세서에서 확인한 금액을 원 단위로 입력하세요. 면세라면 0을 입력하세요.</p>
          <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">
            {fields.map(([key, label, placeholder]) => (
              <label key={key} className="min-w-0">{label}
                <AmountInput placeholder={placeholder} maxLength={15}
                  defaultValue={initial[key]?.toLocaleString("ko-KR") ?? ""}
                  onChange={e => {
                    const raw = e.currentTarget.value;
                    const value = !raw && (key === "income_tax" || key === "local_tax") ? null : amount(raw);
                    setPay(prev => ({ ...prev, [key]: value }));
                  }}/>
              </label>
            ))}
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2>월 고정비</h2>
            <button type="button" disabled={rows.length >= 100} className="text-link flex items-center gap-1 py-2"
              onClick={() => {
                changed();
                setRows([...rows, { title: "", amount: 0, id: nextId.current++ }]);
              }}><Plus size={16}/>항목 추가</button>
          </div>
          {!rows.length && <p className="hint mt-3">통신비, OTT 구독료, 월세처럼 매달 나가는 비용을 추가하세요.</p>}
          {!!rows.length && <p className="hint mt-2">결제일이 없는 달에는 말일로 표시합니다. 거래명과 금액을 동일하게 등록하면 대시보드에서 고정비로 인식합니다.</p>}
          {rows.map((item, index) => (
            <div key={item.id} className="mt-5 grid grid-cols-[1fr_1fr_auto] items-center gap-3 border-t pt-5 sm:grid-cols-[1fr_1fr_7rem_auto]">
              <Input aria-label={`고정비 ${index + 1} 항목명`} placeholder="예) 통신비" maxLength={50}
                value={item.title} onChange={e => setRows(rows.map(row => row === item ? { ...row, title: e.target.value } : row))}/>
              <AmountInput aria-label={`고정비 ${index + 1} 금액`} placeholder="금액 (원)" maxLength={15}
                defaultValue={item.amount ? Math.abs(item.amount).toLocaleString("ko-KR") : ""}
                onChange={e => setRows(rows.map(row => row === item ? { ...row, amount: -amount(e.target.value) } : row))}/>
              <div className="col-span-2 flex items-center gap-3 sm:col-span-1 sm:block">
                <span className="hint sm:hidden">결제일</span>
                <div className="min-w-0 flex-1">
                  <Select hideLabel label={`고정비 ${index + 1} 결제일`} options={paymentDays}
                    value={String(item.day ?? "")} onChange={value => {
                      changed();
                      setRows(rows.map(row => row === item ? { ...row, day: value ? Number(value) : undefined } : row));
                    }}/>
                </div>
              </div>
              <button type="button" className="icon col-start-3 row-start-1 hover:text-expense sm:col-start-4" aria-label={`고정비 ${index + 1} 삭제`}
                onClick={() => { changed(); setRows(rows.filter(row => row !== item)); }}><Trash2 size={17}/></button>
            </div>
          ))}
        </Card>
      </fieldset>
      <div className="min-w-0 space-y-5">
        {error ? <Card role="alert" className="text-expense">{error}</Card> : <PlanResult plan={plan}/>}
        <button disabled={pending || !!error} className="action w-full">{pending ? "저장 중…" : "급여·고정비 저장"}</button>
        {problem && <p role="alert" className="text-expense">{problem}</p>}
        <p className="hint text-center" role="status">{notice || (demo ? "데모는 이 브라우저에만 저장됩니다." : "로그인한 계정에 저장됩니다.")}</p>
      </div>
    </form>
  </>;
}
