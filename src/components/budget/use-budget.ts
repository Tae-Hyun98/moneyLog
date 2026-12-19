import { BudgetOwner } from "./owner";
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
  const owner = useContext(BudgetOwner);
  const key = owner ? `moneylog:budget:${owner}:${period}` : "moneylog:budget:" + period;
  const amount = useSyncExternalStore<number | null | undefined>(
    subscribe, () => read(key), () => undefined
  );

  function save(value: number | null) {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, String(value));
    window.dispatchEvent(new Event(changed));
  }

  return { amount, save };
}
