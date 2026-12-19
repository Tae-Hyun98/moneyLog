import { won } from "@/lib/money";

export function SignedAmount({ value }: { value: number }) {
  const color = value < 0 ? "text-expense" : value > 0 ? "text-income" : "text-foreground";
  return <span className={color}>{value > 0 ? "+" : ""}{won(value)}</span>;
}
