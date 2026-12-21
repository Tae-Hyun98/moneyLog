"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { monthLink, validMonth } from "@/lib/calendar";
import { LayoutDashboard, ReceiptText, ChartColumnIncreasing, Settings, Wallet } from "lucide-react";

const links = [
  ["/dashborad", "대시보드", LayoutDashboard],
  ["/transactions", "거래 내역", ReceiptText],
  ["/plan", "급여·고정비", Wallet],
  ["/statistics", "통계", ChartColumnIncreasing],
  ["/settings", "설정", Settings],
] as const;

export function Navigation() {
  const path = usePathname();
  const month = useSearchParams().get("month");
  return <nav aria-label="주 메뉴" className="flex justify-around gap-0.5 px-1 pt-1.5 pb-[calc(.375rem+env(safe-area-inset-bottom))] md:flex-col md:gap-1 md:p-4">
    {links.map(([url, title, Icon]) => {
      const active = path === url || path.startsWith(url + "/") ||
        (url === "/dashborad" && (path === "/" || path === "/dashboard"));
      const href = validMonth(month) && url !== "/plan" && url !== "/settings" ? monthLink(url, month) : url;
      return <Link key={url} href={href} aria-current={active ? "page" : undefined}
        className="flex flex-1 flex-col items-center gap-1 rounded-lg py-2 text-[11px] min-[360px]:text-xs font-medium text-muted-foreground hover:bg-hover hover:text-foreground active:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-primary aria-[current=page]:bg-accent md:flex-row md:gap-3 md:px-3 md:py-3 md:text-[15px]">
        <Icon className="max-md:size-[21px]" size={19} strokeWidth={active ? 2 : 1.7}/>{title}
      </Link>;
    })}
  </nav>;
}
