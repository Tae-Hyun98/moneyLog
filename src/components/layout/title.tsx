"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { LoadingToolbar } from "@/components/ui/loading";
import { DatePicker } from "@/components/ui/date-picker";
import { monthLink, moveDate } from "@/lib/calendar";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Title({ title, month, current, today }: { title: string; month: string; current: string; today: string }) {
  const path = usePathname();
  const params = useSearchParams();
  const home = title === "대시보드";
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const go = (next: string) => startTransition(() => {
    let href = next === current ? path : monthLink(path, next);
    if (path === "/transactions") {
      const query = new URLSearchParams(params);
      query.delete("date");
      if (next === current) query.delete("month");
      else query.set("month", next);
      href = query.size ? path + "?" + query : path;
    }
    router.push(href, { scroll: false });
  });
  if (pending) return <LoadingToolbar/>;
  return <div className="month-toolbar flex items-center justify-between gap-2 md:gap-5">
    <h1 className={home ? "max-md:sr-only" : "max-md:text-xl"}>{home ? "홈" : title}</h1>
    <div role="group" aria-label="월별 조회" className="flex min-w-0 items-center md:mr-auto">
      <button className="icon text-foreground disabled:cursor-not-allowed disabled:opacity-35" aria-label="이전 달" disabled={month === "0001-01"}
        onClick={() => go(moveDate(month + "-01", -1).slice(0, 7))}><ChevronLeft size={19}/></button>
      <div className="min-w-0 w-24 sm:w-28">
        <DatePicker label="조회 월" mode="month" hideLabel restrictFuture today={current} value={month} onChange={go}/>
      </div>
      <button className="icon text-foreground disabled:cursor-not-allowed disabled:opacity-35" aria-label="다음 달" disabled={month >= current}
        onClick={() => go(moveDate(month + "-01", 1).slice(0, 7))}><ChevronRight size={19}/></button>
      {month !== current && <button className="hidden md:block min-h-11 shrink-0 rounded-lg px-2 py-2 font-medium text-primary enabled:hover:bg-hover disabled:text-muted-foreground"
        onClick={() => go(current)}>이번 달</button>}
    </div>
    {home && <span className="hint ml-auto">
      {month === current ? Number(today.slice(-2)) + "일 " + "일월화수목금토"[new Date(today).getUTCDay()] + "요일"
        : <button type="button" className="text-link md:hidden" onClick={() => go(current)}>이번 달</button>}
    </span>}
  </div>;
}
