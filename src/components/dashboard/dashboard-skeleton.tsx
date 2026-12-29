"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { validMonth } from "@/lib/calendar";
import { Bar, Pair, Rows } from "@/components/ui/skeleton";

export function DashboardSkeleton({ past }: { past?: boolean }) {
  return <Suspense fallback={<WalletSkeleton/>}><DashboardLayout past={past}/></Suspense>;
}

function DashboardLayout({ past }: { past?: boolean }) {
  const query = useSearchParams();
  const month = query.get("month");
  const previous = past ?? (validMonth(month) && month < new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul", year: "numeric", month: "2-digit",
  }).format(new Date()));
  if (!previous && query.get("setup") === "1") return <div data-layout="setup" className="surface mx-auto max-w-lg space-y-6">
    <div className="py-2.5"><Pair/></div>
    <div className="grid grid-cols-3 gap-2">{[0,1,2].map(i => <Bar key={i} size="h-1"/>)}</div>
    <div className="space-y-3"><Bar size="h-7 w-3/4"/><Bar size="h-4 w-full"/></div>
    <Bar size="h-16 w-full"/>
    <div className="grid grid-cols-3 gap-2">{[0,1,2].map(i => <Bar key={i} size="h-11"/>)}</div>
    <Bar size="h-13 w-full"/>
  </div>;

  if (previous || query.get("summary") === "1") return <div data-layout="summary" className="space-y-6">
    {!previous && <div className="space-y-4">
      <Bar size="h-6 w-24"/>
      <div className="space-y-3 rounded-3xl bg-accent p-6"><Bar size="h-5 w-32"/><Bar size="h-9 w-2/5"/><Bar size="h-4 w-3/4"/></div>
    </div>}
    <Card className="grid gap-5 lg:grid-cols-[1.55fr_1fr] lg:gap-8">
      <div className="space-y-4"><Pair/><Bar size="h-9 w-1/2"/><Bar size="h-2 w-full"/><Pair/></div>
      <div className="space-y-4 border-t pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
        <div className="py-2.5"><Pair/></div><Pair/><Pair/><div className="border-t pt-3"><Pair/></div>
      </div>
    </Card>
    <div className="surface"><Pair/><Rows count={3}/></div>
  </div>;

  return <WalletSkeleton/>;
}

function WalletSkeleton() {
  return <div data-layout="wallet" className="grid gap-6 lg:grid-cols-2">
    <div className="min-w-0 space-y-4 md:space-y-5">
      <div className="rounded-3xl bg-accent p-5 sm:p-7">
        <div className="flex items-center justify-between">
          <div className="flex-1 space-y-3"><Bar size="h-5 w-2/3"/><Bar size="h-9 w-4/5 sm:h-12"/></div>
          <Bar size="aspect-[10/9] w-[26%] max-w-24"/>
        </div>
        <Bar size="mt-5 mb-3 h-2.5 w-full"/><Pair/>
      </div>
      <Bar size="h-[54px] w-full"/>
    </div>
    <div className="surface"><Pair/><Rows count={3}/></div>
    <div className="surface border-t pt-3 md:pt-6 lg:col-span-2">
      <Rows count={2}/>
    </div>
  </div>;
}
