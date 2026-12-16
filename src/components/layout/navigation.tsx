"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ArrowLeftRight, ChartPie, Settings } from "lucide-react";

const links = [
  ["/dashboard", "대시보드", LayoutDashboard],
  ["/transactions", "거래 내역", ArrowLeftRight],
  ["/statistics", "통계", ChartPie],
  ["/settings", "설정", Settings],
] as const;

export function Navigation() {
  const path = usePathname();
  return <nav aria-label="주 메뉴" className="flex justify-around gap-1 p-2 pb-[max(.5rem,env(safe-area-inset-bottom))] md:flex-col md:p-4">
    {links.map(([url, title, Icon]) => {
      const active = path === url || path.startsWith(url + "/");
      return <Link key={url} href={url} aria-current={active ? "page" : undefined}
        className="flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-xs font-semibold text-muted-foreground hover:bg-background aria-[current=page]:bg-accent aria-[current=page]:text-primary md:flex-row md:gap-3 md:p-4 md:text-sm">
        <Icon size={20}/>{title}
      </Link>;
    })}
  </nav>;
}
