import { queryOptions, QueryClient } from "@tanstack/react-query";
import type { Transaction } from "@/types/transaction";
import type { FixedExpense, MonthlyPlan } from "./monthly-plan";
import type { Preferences } from "./preferences";
import type { BudgetSource } from "./supabase/budgets";
import { monthKey } from "./ledger";

export function createLedgerClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // 메뉴 이동과 시간 경과만으로는 재조회하지 않는다.
        staleTime: Infinity,
        gcTime: Infinity,
        refetchOnMount: query => query.state.isInvalidated || query.state.status === "error",
        refetchOnWindowFocus: "always",
        refetchOnReconnect: "always",
        retry: 1,
      },
    },
  });
}

type Settings = { budget: BudgetSource; expenses: FixedExpense[] | null; preferences: Preferences };
export type InitialSettings = Promise<(Settings & { owner: string }) | null>;
export type InitialPeriod = Promise<{ owner: string; end: string; rows: Transaction[] } | null>;

// 최초 요청만 서버가 시작한 조회를 이어받는다. 저장 후 갱신과 탭 복귀에는 재사용하지 않는다.
const consumed = new WeakSet<Promise<unknown>>();
async function takeInitial<T extends { owner: string }>(owner: string, initial: Promise<T | null>) {
  if (consumed.has(initial)) return null;
  consumed.add(initial);
  const result = await Promise.resolve(initial).catch(() => null);
  return result?.owner === owner ? result : null;
}
type Plan = { plan: MonthlyPlan; revision: string | null };

async function read<T>(owner: string, query: string, signal: AbortSignal, client: QueryClient) {
  const response = await fetch("/api/ledger" + query, { cache: "no-store", signal });
  const result: (T & { owner: string }) | null = response.ok ? await response.json() : null;
  if (response.status === 401 || (result && result.owner !== owner)) {
    client.clear();
    window.location.replace("/login");
  }
  if (!result || result.owner !== owner) throw new Error("계정 데이터를 불러오지 못했습니다.");
  return result;
}

export const settingsQuery = (owner: string, initial?: InitialSettings) => queryOptions({
  queryKey: ["settings", owner],
  queryFn: async context => {
    const result = initial && !context.client.getQueryData(context.queryKey) ? await takeInitial(owner, initial) : null;
    return result ?? read<Settings>(owner, "", context.signal, context.client);
  },
  enabled: !!owner,
});

export const planQuery = (owner: string) => queryOptions({
  queryKey: ["plan", owner],
  queryFn: ({ signal, client }) => read<Plan>(owner, "?plan=1", signal, client),
  enabled: !!owner,
});

export const transactionsQuery = (owner: string, end: string, initial?: InitialPeriod) => queryOptions({
  queryKey: ["transactions", owner, end],
  queryFn: async context => {
    const result = initial && !context.client.getQueryData(context.queryKey) ? await takeInitial(owner, initial) : null;
    if (result?.end === end) return result.rows;
    return (await read<{ rows: Transaction[] }>(owner, "?month=" + end, context.signal, context.client)).rows;
  },
});

// 이번 달을 기준으로 겹치지 않는 6개월 단위를 사용해 통계와 자주 쓰는 거래를 공유한다.
export function periods(current: string, month: string, statistics: boolean) {
  const index = (key: string) => Number(key.slice(0, 4)) * 12 + Number(key.slice(5));
  const offset = Math.floor((index(current) - index(month)) / 6) * 6;
  const end = monthKey(current, -offset);
  const earlier = monthKey(end, -6);
  return statistics && month !== end && earlier >= "0001-01" ? [end, earlier] : [end];
}

export async function updateTransactions(client: QueryClient, owner: string, saved: Transaction, deleted: boolean) {
  const month = saved.date.slice(0, 7);
  const entries = client.getQueriesData<Transaction[]>({ queryKey: ["transactions", owner] });
  for (const [queryKey, rows] of entries) {
    const end = String(queryKey[2]);
    const belongs = month >= monthKey(end, -5) && month <= end;
    if (!belongs && !rows?.some(row => row.id === saved.id)) continue;
    // 저장 전 시작된 조회가 뒤늦게 도착해 변경을 덮어쓰지 않도록 한다.
    const filter = { queryKey, exact: true };
    await client.cancelQueries(filter);
    if (!rows) {
      void client.invalidateQueries(filter);
      continue;
    }
    client.setQueryData<Transaction[]>(queryKey, current => {
      if (!current) return current;
      if (deleted || !belongs) return current.filter(row => row.id !== saved.id);
      const found = current.some(row => row.id === saved.id);
      const next = found ? current.map(row => row.id === saved.id ? saved : row) : [saved, ...current];
      return next.sort((a, b) => b.date.localeCompare(a.date));
    });
  }
}

export async function refreshSettings(client: QueryClient) {
  await client.invalidateQueries({ queryKey: ["settings"] });
}
