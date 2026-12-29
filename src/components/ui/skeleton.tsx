export function Bar({ size }: { size: string }) {
  return <div className={`rounded-xl bg-foreground/10 ${size}`}/>;
}

export function Pair() {
  return <div className="flex items-center justify-between py-1"><Bar size="h-4 w-1/4"/><Bar size="h-4 w-1/3"/></div>;
}

export function Rows({ count }: { count: number }) {
  return <div className="divide-y">{Array.from({ length: count }, (_, i) =>
    <div key={i} className="flex items-center gap-3 py-3.5">
      <Bar size="size-11"/><div className="flex-1 space-y-3 py-1"><Bar size="h-4 w-2/3"/><Bar size="h-3 w-1/2"/></div><Bar size="h-5 w-1/4"/>
    </div>)}</div>;
}

export function Tabs({ count = 2 }: { count?: number }) {
  return <div className="tabs">{Array.from({ length: count }, (_, i) =>
    <div key={i} className="grid h-11 flex-1 place-items-center"><Bar size="h-4 w-1/2"/></div>)}</div>;
}
