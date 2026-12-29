import { LoaderCircle } from "lucide-react";

export function LoadingStatus({ label }: { label: string }) {
  return <div role="status" className="flex min-h-11 items-center gap-2.5 text-sm font-medium text-muted-foreground">
    <LoaderCircle size={20} aria-hidden className="shrink-0 text-primary motion-safe:animate-spin"/>
    {label}
  </div>;
}

export function LoadingPanel({ compact = false, label = "가계부를 불러오는 중이에요" }: {
  compact?: boolean; label?: string;
}) {
  if (compact) return <LoadingStatus label={label}/>;
  return <div className="space-y-4">
    <LoadingStatus label={label}/>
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
