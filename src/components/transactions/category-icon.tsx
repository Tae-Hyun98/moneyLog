import { Banknote, Bus, CircleEllipsis, Coins, House, ShoppingBag, Utensils, type LucideIcon } from "lucide-react";

const styles: Record<string, [LucideIcon, string]> = {
  식비: [Utensils, "bg-[#fff1df] text-[#b85009] dark:bg-orange-950 dark:text-orange-300"],
  교통: [Bus, "bg-accent text-primary"],
  주거: [House, "bg-[#e2f4f6] text-[#157383] dark:bg-cyan-950 dark:text-cyan-300"],
  쇼핑: [ShoppingBag, "bg-[#f1eaff] text-[#7444ba] dark:bg-purple-950 dark:text-purple-300"],
  급여: [Banknote, "bg-emerald-500/15 text-income"],
  부수입: [Coins, "bg-emerald-500/15 text-income"],
  기타: [CircleEllipsis, "bg-hover text-muted-foreground"],
};

export function CategoryIcon({ name }: { name: string }) {
  const [Icon, color] = styles[name] ?? styles.기타;
  return <span className={"grid size-11 shrink-0 place-items-center rounded-2xl " + color}>
    <Icon size={21} aria-hidden/>
  </span>;
}
