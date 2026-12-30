import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { PlanSkeleton, ScheduleSkeleton } from "@/components/plan/plan-skeleton";
import { StatisticsSkeleton } from "@/components/statistics/statistics-skeleton";
import { Bar, Pair, Rows, Tabs } from "./skeleton";
import type { Screen } from "@/components/transactions/ledger-view";
import { ListSkeleton } from "./list-skeleton";

export function LoadingDots() {
  return <span role="status" className="inline-flex items-center align-middle text-muted-foreground">
    <span aria-hidden className="inline-flex flex-nowrap items-center gap-1">
      {[0, 150, 300].map(delay => (
        <span key={delay} className="size-1 shrink-0 rounded-full bg-current motion-safe:animate-[loading-dot_1.05s_ease-in-out_infinite]"
          style={{ animationDelay: `${delay}ms` }}/>
      ))}
    </span>
    <span className="sr-only">불러오는 중</span>
  </span>;
}

export function LoadingStatus({ label }: { label: string }) {
  return <div role="status" className="flex min-h-11 w-full min-w-0 items-center">
    <span className="sr-only">{label}</span>
    <span aria-hidden className="h-5 w-36 max-w-full rounded-full bg-foreground/10 motion-safe:animate-pulse"/>
  </div>;
}

export function LoadingToolbar({ home = false }: { home?: boolean }) {
  return <div className="month-toolbar" role="status">
    <span className="sr-only">월별 조회 중</span>
    <div aria-hidden className="flex h-11 items-center justify-between gap-3 motion-safe:animate-pulse md:justify-start md:gap-5">
      <Bar size={home ? "hidden md:block md:h-7 md:w-12" : "h-6 w-20 md:h-7 md:w-24"}/>
      <span className="flex w-46 min-w-0 items-center justify-between gap-3 sm:w-50">
        <span className="size-5 shrink-0 rounded-full bg-foreground/10"/>
        <span className="h-5 w-24 rounded-md bg-foreground/10"/>
        <span className="size-5 shrink-0 rounded-full bg-foreground/10"/>
      </span>
      {home && <Bar size="ml-auto h-4 w-16"/>}
    </div>
  </div>;
}

type View = Screen | "plan" | "login";

const labels: Record<View, string> = {
  dashboard: "홈", list: "거래 내역", statistics: "소비 통계", scheduled: "월 고정지출",
  manage: "결제 예정액", plan: "지출 계획과 급여", login: "로그인",
  edit: "거래 상세", new: "빠른 기록",
};

export function LoadingPanel({ view = "dashboard", toolbar, modal, label, past }: {
  view?: View; toolbar?: boolean; modal?: boolean; label?: string; past?: boolean;
}) {
  if (view === "manage") return <div className="menu-row">월 고정지출<LoadingDots/></div>;
  if (view === "edit" || view === "new") return <div className={modal ? "" : "quick-entry surface mx-auto w-full max-w-lg"}>
    <EditorSkeleton detail={view === "edit"}/>
  </div>;
  return <>
    {toolbar && <LoadingToolbar home={view === "dashboard"}/>}
    <div role="status" data-skeleton={view}>
      <span className="sr-only">{label ?? labels[view] + " 불러오는 중"}</span>
      <div aria-hidden className="space-y-6 motion-safe:animate-pulse">
        {view === "dashboard" && <DashboardSkeleton past={past}/>}
        {view === "list" && <ListSkeleton><Rows count={3}/></ListSkeleton>}
        {view === "statistics" && <StatisticsSkeleton/>}
        {view === "scheduled" && <ScheduleSkeleton/>}
        {view === "plan" && <PlanSkeleton/>}
        {view === "login" && <LoginSkeleton/>}
      </div>
    </div>
  </>;
}

function LoginSkeleton() {
  return <div className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
    <div className="flex flex-col items-center gap-3 rounded-3xl px-2 py-2 md:gap-5 md:bg-background md:py-16">
      <Bar size="aspect-[330/192] w-52 max-w-full md:w-80"/>
      <Bar size="h-16 w-44 md:h-20"/><Bar size="h-12 w-52"/>
    </div>
    <div className="space-y-4 md:px-3">
      <Bar size="mb-5 h-7 w-16"/>
      {[0,1].map(i => <div key={i} className="space-y-2"><Bar size="h-5 w-16"/><Bar size="h-12 w-full"/></div>)}
      <div className="flex h-11 items-center gap-2"><Bar size="size-5"/><Bar size="h-4 w-1/2"/></div>
      <Bar size="h-[54px] w-full"/><div className="py-3"><div className="border-t"/></div><Bar size="h-13 w-full"/>
    </div>
  </div>;
}

function EditorSkeleton({ detail }: { detail: boolean }) {
  return <div role="status" data-skeleton={detail ? "edit" : "new"}>
    <span className="sr-only">{detail ? "거래 상세" : "거래 입력"} 불러오는 중</span>
    <div aria-hidden className="flex flex-col gap-4 motion-safe:animate-pulse">
      <div className="flex h-11 items-center gap-3"><Bar size="size-6"/><Bar size="h-6 w-24"/>{!detail && <Bar size="ml-auto h-4 w-20"/>}</div>
      {detail ? <>
        <div className="space-y-3 pt-3 pb-2"><Bar size="size-11"/><Bar size="h-8 w-1/2"/><Bar size="h-9 w-3/5"/></div>
        <div className="space-y-4 border-t py-5">{[0,1,2,3].map(i => <Pair key={i}/>)}</div>
        <Bar size="h-13 w-full"/><Bar size="mx-auto my-3 h-5 w-24"/>
      </> : <>
        <Tabs/><Bar size="mx-auto mt-3 h-10 w-2/5"/><Bar size="mx-auto h-4 w-1/2"/>
        <div className="flex justify-evenly">{[0,1,2,3,4].map(i => <Bar key={i} size="h-16 w-10"/>)}</div>
        <div className="grid grid-cols-2 gap-3"><Bar size="h-11"/><Bar size="h-11"/></div>
        <div className="grid grid-cols-3 gap-2">{Array.from({ length: 12 }, (_, i) => <Bar key={i} size="h-[clamp(44px,6.4dvh,58px)]"/>)}</div>
        <Bar size="h-[54px] w-full"/>
      </>}
    </div>
  </div>;
}
