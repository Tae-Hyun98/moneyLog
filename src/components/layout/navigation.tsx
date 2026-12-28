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
  return <nav aria-label="주 메뉴" className="flex items-center justify-around px-1 pt-2 pb-[calc(.5rem+env(safe-area-inset-bottom))] md:flex-col md:items-stretch md:gap-2 md:p-4">
    {links.map(([url, title, Icon]) => {
      const add = url === "/transactions/new";
      const active = url === path || (url === "/dashborad" && ["/", "/dashboard"].includes(path)) ||
        (url === "/settings" && ["/plan", "/manage", "/scheduled"].includes(path)) ||
        (url === "/transactions" && path.endsWith("/edit"));
      const selected = query.get("date");
      if (add) return <TransactionTrigger key={url} target={{ month: month ?? undefined, date: path === "/transactions" ? selected ?? undefined : undefined }}
        aria-label={title} className="action max-md:hidden mx-1 size-12 rounded-2xl p-0 md:order-last md:mx-0 md:mt-5 md:w-full">
        <Icon size={24} aria-hidden/><span className="max-md:sr-only">{title}</span>
      </TransactionTrigger>;
      const href = validMonth(month) && url !== "/settings" ? monthLink(url, month) : url;
      return <Link key={url} href={href} aria-label={title} aria-current={active ? "page" : undefined}
        className="flex min-h-12 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[13px] font-medium text-muted-foreground hover:bg-hover hover:text-foreground aria-[current=page]:font-bold aria-[current=page]:text-primary md:flex-row md:justify-start md:gap-3 md:px-4 md:text-base aria-[current=page]:bg-accent">
        <Icon size={21} strokeWidth={active ? 2.4 : 1.9} aria-hidden/>
        <span>{title}</span>
      </Link>;
    })}
  </nav>;
}
