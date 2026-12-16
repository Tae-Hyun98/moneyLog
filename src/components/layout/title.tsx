import Link from "next/link";
import { Plus } from "lucide-react";

export function Title({ title }: { title: string }) {
  return <div className="flex items-center justify-between gap-2">
    <div><h1>{title}</h1><p className="hint mt-1">2026년 12월 16일 기준</p></div>
    <Link className="action" href="/transactions/new"><Plus size={18}/>거래 등록</Link>
  </div>;
}
