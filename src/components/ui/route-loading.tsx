"use client";

import { usePathname } from "next/navigation";
import { LoadingPanel } from "./loading";

export function RouteLoading() {
  const path = usePathname();
  if (path === "/transactions") return <LoadingPanel view="list" toolbar/>;
  if (path === "/transactions/new") return <LoadingPanel view="new"/>;
  if (path.endsWith("/edit")) return <LoadingPanel view="edit"/>;
  if (path === "/statistics") return <LoadingPanel view="statistics" toolbar/>;
  if (path === "/settings" || path === "/manage") return <LoadingPanel view="settings"/>;
  if (path === "/plan") return <LoadingPanel view="plan"/>;
  if (path === "/scheduled") return <div className="mx-auto w-full max-w-2xl space-y-5">
    <div className="h-11 w-40 rounded-xl bg-foreground/10 motion-safe:animate-pulse"/>
    <LoadingPanel view="scheduled"/>
  </div>;
  if (path === "/login" || path === "/signup") return <LoadingPanel view="login"/>;
  return <LoadingPanel view="dashboard" toolbar/>;
}
