"use client";

import { usePathname, useRouter } from "next/navigation";
import { DatePicker } from "@/components/ui/date-picker";
import { monthLink, moveDate } from "@/lib/calendar";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

export function Title({ title, month, current }: { title: string; month: string; current: string }) {
  const path = usePathname();
  const router = useRouter();
  const go = (next: string) => router.push(next === current ? path : monthLink(path, next), { scroll: false });
  return <div className="max-md:contents md:flex md:flex-wrap md:items-center md:justify-between md:gap-5">
    <div className="flex items-center justify-between gap-2 md:contents">
      <h1>{title}</h1>
      <Link className="action md:order-last" href={monthLink("/transactions/new", month)}><Plus size={18}/>거래 등록</Link>
    </div>
    <div role="group" aria-label="월별 조회" className="month-toolbar flex w-full items-center gap-2 md:order-last lg:order-none lg:mr-auto lg:w-auto">
      <button className="icon border bg-card disabled:cursor-not-allowed disabled:opacity-35" aria-label="이전 달" disabled={month === "0001-01"}
        onClick={() => go(moveDate(month + "-01", -1).slice(0, 7))}><ChevronLeft size={19}/></button>
      <div className="min-w-0 flex-1 lg:w-40 max-[360px]:[&_.date-trigger]:px-2 max-[360px]:[&_.date-trigger]:text-sm">
        <DatePicker label="조회 월" mode="month" hideLabel restrictFuture today={current} value={month} onChange={go}/>
      </div>
      <button className="icon border bg-card disabled:cursor-not-allowed disabled:opacity-35" aria-label="다음 달" disabled={month >= current}
        onClick={() => go(moveDate(month + "-01", 1).slice(0, 7))}><ChevronRight size={19}/></button>
      {month !== current && <button className="min-h-11 shrink-0 rounded-lg px-2 py-2 font-medium text-primary enabled:hover:bg-hover disabled:text-muted-foreground"
        onClick={() => go(current)}>이번 달</button>}
    </div>
  </div>;
}
