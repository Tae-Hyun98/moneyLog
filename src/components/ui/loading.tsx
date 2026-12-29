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

export function LoadingPanel({ compact = false, toolbar = false, label = "가계부를 불러오는 중이에요" }: {
  compact?: boolean; toolbar?: boolean; label?: string;
}) {
  if (compact) return <LoadingStatus label={label}/>;
  return <>
    {toolbar && <LoadingToolbar/>}
    <LoadingCards label={label}/>
  </>;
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
