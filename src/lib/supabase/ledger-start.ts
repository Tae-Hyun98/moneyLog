import { headers } from "next/headers";
import { loadBudgets } from "./budgets";
import { loadFixedExpenses } from "./fixed-expenses";
import { loadTransactions } from "./transactions";
import { currentUser, type VerifiedUser } from "./server";

export async function loadSettings(user: VerifiedUser) {
  const [budget, expenses] = await Promise.all([loadBudgets(user.id), loadFixedExpenses(user)]);
  return { owner: user.id, budget, expenses, preferences: user.preferences };
}

// 메뉴 이동 및 링크 미리보기에는 기존 탭의 캐시를 사용한다.
export async function documentUser() {
  if ((await headers()).get("sec-fetch-dest") !== "document") return null;
  return currentUser();
}

export async function loadPeriod(user: VerifiedUser, end: string) {
  const rows = await loadTransactions(end, "statistics", undefined, user);
  return rows ? { owner: user.id, end, rows } : null;
}
