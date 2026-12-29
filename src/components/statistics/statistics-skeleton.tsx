import { Bar, Pair, Tabs } from "@/components/ui/skeleton";

export function StatisticsSkeleton() {
  return <>
    <div className="grid items-center gap-5 rounded-3xl bg-accent p-5 sm:p-7 lg:grid-cols-2 lg:gap-12">
      <div><Pair/><Bar size="mt-2 h-11 w-2/3"/><Bar size="my-3 h-2.5 w-full"/><Pair/></div>
      <div className="space-y-3 border-t border-foreground/10 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10"><Pair/><Pair/></div>
    </div>
    <div className="lg:hidden"><Tabs/></div>
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="surface"><Pair/>
        <div className="mt-6 space-y-4">{[0,1,2,3].map(i =>
          <div key={i}><Pair/><Bar size="mt-2 h-2 w-full"/></div>)}</div>
      </div>
      <div className="surface hidden lg:block"><Pair/>
        <div className="mt-5 grid gap-3">{[0,1,2,3,4,5].map(i =>
          <div key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)_6rem] items-center gap-2 py-2">
            <Bar size="h-4 w-8"/><Bar size="h-3"/><Bar size="h-4"/>
          </div>)}</div>
      </div>
    </div>
  </>;
}
