"use client";

import { usePathname } from "next/navigation";
import { Brand } from "@/components/layout/brand";
import { RouteLoading } from "@/components/ui/route-loading";
import { Bar } from "@/components/ui/skeleton";

export default function Loading() {
  const path = usePathname();
  if (path === "/login" || path === "/signup") return <main className="grid min-h-dvh place-items-center p-4">
    <div className="w-full max-w-md rounded-[28px] bg-card p-3 sm:border sm:p-8 md:max-w-4xl">
      <div className="mb-5 flex items-center justify-between"><Brand/><Bar size="size-11"/></div>
      <RouteLoading/>
    </div>
  </main>;
  return <div className="md:ml-56">
    <div className="fixed inset-y-0 left-0 hidden w-56 border-r bg-card px-7 md:block">
      <div className="flex h-16 items-center"><Brand/></div>
      {[0,1,2,3,4].map(i => <Bar key={i} size="my-8 h-5 w-24"/>)}
    </div>
    <div className="app-head flex h-16 items-center justify-between bg-card md:border-b md:px-8 xl:px-12">
      <div className="md:hidden"><Brand/></div><Bar size="hidden h-5 w-20 md:block"/><Bar size="h-8 w-20"/>
    </div>
    <div className="app-content mx-auto flex max-w-[1200px] flex-col gap-6 pt-2 pb-24 md:px-8 md:pt-8 xl:px-12 xl:pt-10"><RouteLoading/></div>
  </div>;
}
