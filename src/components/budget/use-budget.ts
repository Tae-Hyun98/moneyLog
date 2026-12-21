import { BudgetOwner } from "./owner";
import { changeBudget } from "@/app/(dashboard)/budget-actions";
import { useContext, useSyncExternalStore } from "react";

const changed = "moneylog:budget-change";

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(changed, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(changed, refresh);
  };
}

function read(key: string) {
  try {
    const amount = Number(localStorage.getItem(key));
    return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
  } catch {
    return null;
  }
}

export function useBudget(period: string) {
  const source = useContext(BudgetOwner);
  const owner = source?.owner;
  const key = owner ? `moneylog:budget:${owner}:${period}` : "moneylog:budget:" + period;
  const local = useSyncExternalStore<number | null | undefined>(
    subscribe, () => read(key), () => undefined
  );
  const values = source?.values;
  const synced = typeof values === "object";
  const amount = synced ? values[period] ?? null : local;

  async function save(value: number | null) {
    if (synced) return changeBudget(period, value, amount ?? null);
    if (source?.values === "error") return "예산을 불러오지 못했습니다.";
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, String(value));
    window.dispatchEvent(new Event(changed));
    return null;
  }

  return { amount, save, synced, legacy: synced && !amount ? local : null, status: source?.values };
}
