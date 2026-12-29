"use client";

import { Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { calendarMonth, validMonth } from "@/lib/calendar";

function Dates() {
  const params = useSearchParams();
  const view = params.get("view");
  if (view === "month") return null;
  const calendar = view === "calendar";
  const month = params.get("month");
  const period = validMonth(month) ? calendarMonth(month + "-01") : null;
  const weeks = period ? Math.ceil((period.start + period.days.length) / 7) : 5;
  return <div className="mx-auto grid max-w-2xl grid-cols-7 justify-items-center gap-y-1">
    {calendar && Array.from({ length: 7 }, (_, i) => <div className="my-2 h-3 w-4 rounded bg-foreground/10" key={i}/>)}
    {Array.from({ length: calendar ? weeks * 7 : 7 }, (_, i) =>
      <div key={i} className={calendar ? "my-2 h-7 w-7 rounded-lg bg-foreground/10" : "my-1 h-14 w-8 rounded-xl bg-foreground/10"}/>)}
  </div>;
}

export function ListSkeleton({ children }: { children: ReactNode }) {
  return <div className="surface space-y-5">
    <div className="tabs">{[0,1,2].map(i => <div key={i} className="grid h-11 flex-1 place-items-center">
      <div className="h-4 w-12 rounded bg-foreground/10"/>
    </div>)}</div>
    <Suspense fallback={<div className="h-16"/>}><Dates/></Suspense>
    <div className="flex gap-3"><div className="h-11 flex-1 rounded-xl bg-foreground/10"/><div className="h-11 w-20 rounded-xl bg-foreground/10"/></div>
    <div className="flex h-14 justify-between border-b py-3">
      <div className="h-4 w-28 rounded bg-foreground/10"/><div className="h-4 w-20 rounded bg-foreground/10"/>
    </div>
    <div className="h-6 w-32 rounded-lg bg-foreground/10"/>
    {children}
  </div>;
}
