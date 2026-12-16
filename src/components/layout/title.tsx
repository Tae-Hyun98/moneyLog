import { getToday } from "@/lib/today";
import Link from "next/link";
import { Plus } from "lucide-react";

export async function Title({ title }: { title: string }) {
  const today = await getToday();
  return <div className="flex items-center justify-between gap-2">
    <div><h1>{title}</h1><p className="hint mt-1"><time dateTime={today.iso}>{today.label} 기준</time></p></div>
    <Link className="action" href="/transactions/new"><Plus size={18}/>거래 등록</Link>
  </div>;
}
