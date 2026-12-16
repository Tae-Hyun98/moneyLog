import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import { income, expense, won } from "@/lib/demo";
import { Card } from "@/components/ui/card";

const totals = [
  ["이달의 잔액",income-expense,Wallet,"bg-blue-600 text-white border-blue-600"],
  ["수입",income,ArrowDownLeft,"text-income"],
  ["지출",expense,ArrowUpRight,"text-expense"],
] as const;

export function Summary() {
  return <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5">
    {totals.map(([label,value,Icon,color]) =>
      <Card key={label} className={color+" first:col-span-2 lg:first:col-span-1 p-4"}>
        <div className="flex items-center justify-between font-semibold">{label}<Icon size={21}/></div>
        <p className="mt-4 text-lg font-bold tracking-tight sm:text-2xl xl:text-3xl">{won(value)}</p>
      </Card>)}
  </div>;
}
