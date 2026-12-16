import Link from "next/link";
import { ChartNoAxesColumnIncreasing } from "lucide-react";

export function Brand() {
  return <Link href="/dashboard" className="inline-flex items-center gap-2 text-xl font-bold tracking-tight">
    <ChartNoAxesColumnIncreasing className="rounded-xl bg-blue-600 p-1.5 text-white" size={36} strokeWidth={3}/>
    MoneyLog
  </Link>;
}
