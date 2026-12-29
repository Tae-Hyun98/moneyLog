import { Bar, Pair, Tabs } from "@/components/ui/skeleton";

export function SettingsSkeleton() {
  return <>
    <div className="flex h-11 items-center justify-between"><Bar size="h-8 w-16"/><Bar size="size-6"/></div>
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="min-w-0 space-y-6">
        <div className="flex items-center gap-4 rounded-3xl bg-accent p-5">
          <Bar size="size-12 rounded-full"/>
          <div className="flex-1 space-y-2"><Bar size="h-5 w-2/3"/><Bar size="h-4 w-1/2"/></div><Bar size="h-4 w-12"/>
        </div>
        <div className="surface">
          <Bar size="mb-2 h-5 w-24"/>
          {[0,1,2,3].map(i => <div key={i} className="menu-row">
            <Bar size="size-10"/><Bar size="h-5 w-1/4"/><Bar size="ml-auto h-4 w-1/4"/>
          </div>)}
          <Bar size="mt-3 h-6 w-32"/>
        </div>
      </div>
      <div className="space-y-6">
        <div className="surface"><Bar size="mb-4 h-5 w-24"/><Tabs count={3}/></div>
        <div className="surface space-y-3"><Pair/><Bar size="h-5 w-3/4"/><Bar size="h-12 w-full"/></div>
        <div className="surface"><Pair/></div>
        <Bar size="h-12 w-full"/>
      </div>
    </div>
  </>;
}
