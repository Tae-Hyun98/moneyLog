"use client";

import Link from "next/link";
import { TransactionTrigger } from "@/components/transactions/trigger";
import { usePathname, useSearchParams } from "next/navigation";
import { monthLink, validMonth } from "@/lib/calendar";
import { House, ReceiptText, ChartColumn, Settings, Plus } from "lucide-react";

const links = [
  ["/dashborad", "홈", House],
  ["/transactions", "내역", ReceiptText],
  ["/transactions/new", "빠른 기록", Plus],
  ["/statistics", "통계", ChartColumn],
  ["/settings", "설정", Settings],
] as const;

export function Navigation() {
  const path = usePathname();
  const query = useSearchParams();
  const month = query.get("month");
  return <nav aria-label="주 메뉴" className="flex items-center gap-1 px-2 py-1.5 md:flex-col md:items-stretch md:gap-2 md:p-4">
    {links.map(([url, title, Icon]) => {
      const add = url === "/transactions/new";
      const active = url === path || (url === "/dashborad" && ["/", "/dashboard"].includes(path)) ||
        (url === "/settings" && ["/plan", "/manage", "/scheduled"].includes(path)) ||
        (url === "/transactions" && path.endsWith("/edit"));
      const selected = query.get("date");
      if (add) return <TransactionTrigger key={url} target={{ month: month ?? undefined, date: path === "/transactions" ? selected ?? undefined : undefined }}
        aria-label={title} className="action mx-1 size-12 shrink-0 rounded-full p-0 max-md:shadow-md max-md:shadow-primary/20 md:order-last md:mx-0 md:mt-5 md:w-full md:rounded-2xl">
        <Icon size={25} aria-hidden/><span className="max-md:sr-only">{title}</span>
      </TransactionTrigger>;
      const href = validMonth(month) && url !== "/settings" ? monthLink(url, month) : url;
      return <Link key={url} href={href} prefetch={active || href !== url ? false : url === "/settings" ? true : undefined} aria-label={title} aria-current={active ? "page" : undefined}
        className="flex min-h-13 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-[20px] text-xs font-medium text-muted-foreground hover:bg-hover hover:text-foreground aria-[current=page]:bg-accent aria-[current=page]:font-bold aria-[current=page]:text-primary md:min-h-12 md:flex-row md:justify-start md:gap-3 md:rounded-xl md:px-4 md:text-base">
        <Icon size={22} strokeWidth={active ? 2.5 : 1.9} aria-hidden/>
        <span>{title}</span>
      </Link>;
    })}
  </nav>;
}
