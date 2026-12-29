import type { Screen } from "@/components/transactions/ledger-view";
import { ListSkeleton } from "./list-skeleton";

export function LoadingStatus({ label }: { label: string }) {
  return <div role="status" className="flex min-h-11 w-full min-w-0 items-center">
    <span className="sr-only">{label}</span>
    <span aria-hidden className="h-5 w-36 max-w-full rounded-full bg-foreground/10 motion-safe:animate-pulse"/>
  </div>;
}

export function LoadingToolbar() {
  return <div className="month-toolbar" role="status">
    <span className="sr-only">월별 조회 중</span>
    <div aria-hidden className="flex h-11 items-center justify-between gap-3 motion-safe:animate-pulse md:justify-start md:gap-5">
      <span className="h-6 w-20 rounded-lg bg-foreground/10 md:h-7 md:w-24"/>
      <span className="flex w-46 min-w-0 items-center justify-between gap-3 sm:w-50">
        <span className="size-5 shrink-0 rounded-full bg-foreground/10"/>
        <span className="h-5 w-24 rounded-md bg-foreground/10"/>
        <span className="size-5 shrink-0 rounded-full bg-foreground/10"/>
      </span>
    </div>
  </div>;
}

type View = Screen | "settings" | "plan" | "login";

const labels: Record<View, string> = {
  dashboard: "홈", list: "거래 내역", statistics: "소비 통계", scheduled: "월 고정지출",
  manage: "결제 예정액", settings: "설정", plan: "지출 계획과 급여", login: "로그인",
  edit: "거래 상세", new: "빠른 기록",
};

export function LoadingPanel({ view = "dashboard", toolbar, modal, label }: {
  view?: View; toolbar?: boolean; modal?: boolean; label?: string;
}) {
  if (view === "edit" || view === "new") return <div className={modal ? "" : "quick-entry surface mx-auto w-full max-w-lg"}>
    <EditorSkeleton detail={view === "edit"}/>
  </div>;
  if (view === "dashboard") return <>
    {toolbar && <LoadingToolbar/>}
    <LoadingCards label={label ?? "홈을 불러오는 중이에요"}/>
  </>;
  return <>
    {toolbar && <LoadingToolbar/>}
    <div role="status" data-skeleton={view}>
      <span className="sr-only">{labels[view]} 불러오는 중</span>
      <div aria-hidden className="space-y-6 motion-safe:animate-pulse">
        {view === "list" && <ListSkeleton><Rows count={4}/></ListSkeleton>}
        {view === "manage" && <Rows count={1}/>}
        {view === "statistics" && <>
          <div className="grid items-center gap-5 rounded-3xl bg-accent p-5 sm:p-7 lg:grid-cols-2">
            <div className="space-y-4"><Bar size="h-5 w-24"/><Bar size="h-10 w-2/3"/><Bar size="h-2 w-full"/><Bar size="h-4 w-1/3"/></div>
            <div className="space-y-4"><Pair/><Pair/></div>
          </div>
          <div className="h-13 rounded-2xl bg-hover lg:hidden"/>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="surface space-y-5"><Pair/><Rows count={4}/></div>
            <div className="surface hidden lg:block"><Bar size="h-6 w-32"/>
              <div className="mt-6 flex h-52 items-end gap-4">{[45,65,52,83,60,72].map(height =>
                <div key={height} className="flex-1 rounded-t-lg bg-foreground/10" style={{ height: height + "%" }}/>)}</div>
            </div>
          </div>
        </>}
        {view === "scheduled" && <>
          <div className="space-y-3 rounded-3xl bg-accent p-6"><Bar size="h-5 w-32"/><Bar size="h-10 w-1/2"/><Bar size="h-4 w-2/3"/></div>
          <div className="surface space-y-5"><Pair/><Rows count={3}/></div>
        </>}
        {view === "settings" && <>
          <Bar size="h-8 w-20"/>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-6"><div className="surface"><Rows count={1}/></div>
              <div className="surface space-y-4"><Bar size="h-4 w-24"/><Rows count={4}/></div></div>
            <div className="space-y-6"><div className="surface space-y-4"><Bar size="h-4 w-20"/><Bar size="h-13 w-full"/></div><div className="surface"><Rows count={2}/></div></div>
          </div>
        </>}
        {view === "plan" && <>
          <Bar size="h-8 w-48"/><Bar size="h-4 w-2/3"/>
          <div className="h-13 rounded-2xl bg-hover lg:hidden"/>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="surface space-y-5"><Pair/><Bar size="h-16 w-full"/><Rows count={3}/></div>
            <div className="surface hidden space-y-5 lg:block"><Bar size="h-6 w-32"/><Fields/></div>
          </div>
        </>}
        {view === "login" && <div className="mx-auto grid max-w-4xl items-center gap-8 rounded-3xl bg-card p-6 md:grid-cols-2">
          <div className="flex flex-col items-center gap-4"><Bar size="h-36 w-52"/><Bar size="h-14 w-48"/><Bar size="h-5 w-52"/></div>
          <div className="space-y-5"><Bar size="h-7 w-24"/><Fields/></div>
        </div>}
      </div>
    </div>
  </>;
}

function Bar({ size }: { size: string }) {
  return <div className={`rounded-xl bg-foreground/10 ${size}`}/>;
}

function Pair() {
  return <div className="flex items-center justify-between py-1"><Bar size="h-4 w-16"/><Bar size="h-4 w-1/3"/></div>;
}

function Fields() {
  return [0,1,2].map(i => <div className="space-y-2" key={i}><Bar size="h-4 w-24"/><Bar size="h-12 w-full"/></div>);
}

function Rows({ count }: { count: number }) {
  return <div className="divide-y">{Array.from({ length: count }, (_, i) =>
    <div key={i} className="flex items-center gap-3 py-3">
      <Bar size="size-11"/><div className="flex-1 space-y-2"><Bar size="h-4 w-1/2"/><Bar size="h-3 w-1/3"/></div><Bar size="h-5 w-1/4"/>
    </div>)}</div>;
}

export function EditorSkeleton({ detail }: { detail: boolean }) {
  return <div role="status" data-skeleton={detail ? "edit" : "new"}>
    <span className="sr-only">{detail ? "거래 상세" : "거래 입력"} 불러오는 중</span>
    <div aria-hidden className="flex flex-col gap-4 motion-safe:animate-pulse">
      <div className="flex h-11 items-center"><Bar size="h-6 w-24"/></div>
      {detail ? <>
        <div className="space-y-3 pt-3 pb-2"><Bar size="size-11"/><Bar size="h-8 w-1/2"/><Bar size="h-9 w-3/5"/></div>
        <div className="space-y-4 border-t py-5">{[0,1,2,3].map(i => <Pair key={i}/>)}</div>
        <Bar size="h-13 w-full"/><Bar size="mx-auto my-3 h-5 w-24"/>
      </> : <>
        <Bar size="h-13 w-full"/><Bar size="mx-auto mt-3 h-10 w-2/5"/><Bar size="mx-auto h-4 w-1/2"/>
        <div className="flex justify-evenly">{[0,1,2,3,4].map(i => <Bar key={i} size="h-16 w-10"/>)}</div>
        <div className="grid grid-cols-2 gap-3"><Bar size="h-11"/><Bar size="h-11"/></div>
        <div className="grid grid-cols-3 gap-2">{Array.from({ length: 12 }, (_, i) => <Bar key={i} size="h-[clamp(44px,6.4dvh,58px)]"/>)}</div>
        <Bar size="h-14 w-full"/>
      </>}
    </div>
  </div>;
}

function LoadingCards({ label }: { label: string }) {
  return <div role="status">
    <span className="sr-only">{label}</span>
    <div aria-hidden className="grid gap-6 motion-safe:animate-pulse lg:grid-cols-2">
      <div className="space-y-4">
        <div className="space-y-5 rounded-3xl bg-accent p-6">
          <div className="h-4 w-32 rounded-full bg-primary/15"/>
          <div className="h-9 w-3/5 rounded-xl bg-primary/20"/>
          <div className="h-2 rounded-full bg-primary/15"/>
          <div className="flex justify-between">
            <div className="h-3 w-1/3 rounded-full bg-primary/15"/>
            <div className="h-3 w-1/4 rounded-full bg-primary/15"/>
          </div>
        </div>
        <div className="h-13 rounded-2xl bg-primary/15"/>
      </div>
      <div className="surface space-y-6">
        <div className="h-5 w-24 rounded-full bg-foreground/10"/>
        {[0,1,2].map(row => <div key={row} className="flex items-center gap-3">
          <div className="size-11 rounded-2xl bg-foreground/10"/>
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/2 rounded-full bg-foreground/10"/>
            <div className="h-3 w-1/3 rounded-full bg-foreground/5"/>
          </div>
          <div className="h-4 w-1/4 rounded-full bg-foreground/10"/>
        </div>)}
      </div>
    </div>
  </div>;
}
