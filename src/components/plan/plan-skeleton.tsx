"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Bar, Pair, Tabs } from "@/components/ui/skeleton";

export function PlanSkeleton() {
  return <Suspense fallback={<PlanLayout salary={false}/>}><SelectedPlan/></Suspense>;
}

function SelectedPlan() {
  return <PlanLayout salary={useSearchParams().get("section") === "salary"}/>;
}

function PlanLayout({ salary }: { salary: boolean }) {
  return <>
    <div><div className="flex h-11 items-center gap-3"><Bar size="size-6"/><Bar size="h-7 w-40"/></div>
      <Bar size="mt-2 h-5 w-3/4 max-w-sm"/></div>
    <div className="lg:hidden"><Tabs/></div>
    <div className="grid items-start gap-5 md:gap-6 lg:grid-cols-2">
      <Card data-layout="expenses" className={salary ? "hidden lg:block" : ""}>
        <div className="py-2"><Pair/></div>
        <Bar size="mt-3 h-15 w-full"/>
        <div className="mt-2 divide-y">{[0,1,2].map(i =>
          <div key={i} className="flex items-center gap-3 py-4">
            <div className="flex-1 space-y-3"><Bar size="h-5 w-2/3"/><Bar size="h-4 w-1/2"/></div>
            <Bar size="h-5 w-1/4"/><Bar size="size-4"/>
          </div>)}</div>
      </Card>
      <div data-layout="salary" className={salary ? "space-y-5 md:space-y-6" : "hidden space-y-6 lg:block"}>
        <Card><Pair/><Bar size="mt-2 h-5 w-3/4"/>
          <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">{[0,1].map(i =>
            <div key={i} className="space-y-2"><Bar size="h-5 w-1/3"/><Bar size="h-12 w-full"/></div>)}</div>
          <div className="mt-5 border-t pt-5"><Bar size="h-5 w-1/2"/></div>
        </Card>
        <Card className="space-y-4 rounded-3xl border-0 bg-accent"><Bar size="h-5 w-24"/><Bar size="h-9 w-1/2"/><Pair/><Pair/></Card>
      </div>
    </div>
  </>;
}

export function ScheduleSkeleton() {
  return <>
    <div className="space-y-2 rounded-3xl bg-accent p-5 sm:p-7">
      <Bar size="h-6 w-32"/><Bar size="h-9 w-1/2"/><div className="border-t border-foreground/10 pt-4"><Pair/></div>
    </div>
    <div className="surface">
      <Pair/>
      <div className="mt-2 divide-y">{[0,1,2].map(i =>
        <div key={i} className="flex items-center gap-3 py-4">
          <Bar size="size-10"/><div className="flex-1 space-y-2"><Bar size="h-5 w-2/3"/><Bar size="h-4 w-1/2"/></div>
          <div className="grid w-1/3 justify-items-end gap-2"><Bar size="h-5 w-full"/><Bar size="h-11 w-20 max-w-full"/></div>
        </div>)}</div>
    </div>
  </>;
}
