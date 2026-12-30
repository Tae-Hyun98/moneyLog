"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { settingsQuery, transactionsQuery } from "@/lib/ledger-queries";
import { PreferencesProvider } from "@/components/layout/preferences";
import type { Preferences } from "@/lib/preferences";
import type { FixedExpense } from "@/lib/monthly-plan";
import { createContext, useEffect, type ReactNode } from "react";
import type { BudgetSource } from "@/lib/supabase/budgets";

type Account = {
  owner: string;
  values: BudgetSource["values"] | "loading";
  expenses: FixedExpense[] | null;
};
export const BudgetOwner = createContext<Account | null>(null);

export function AccountProvider({ initial, month, owner, preferences, children }: {
  initial?: import("@/lib/ledger-queries").InitialSettings;
  month: string; owner: string; preferences: Preferences | null; children: ReactNode;
}) {
  const { data, isPending, isError, refetch } = useQuery(settingsQuery(owner, initial));
  const client = useQueryClient();
  const hasBills = data?.expenses?.some(item => !item.month || item.month === month);
  useEffect(() => {
    if (owner && hasBills) void client.prefetchQuery(transactionsQuery(owner, month));
  }, [client, owner, month, hasBills]);

  const account: Account | null = owner ? {
    owner, values: data?.budget.values ?? (isPending ? "loading" : "error"),
    expenses: data?.expenses ?? null,
  } : null;
  return <BudgetOwner value={account}>
    <PreferencesProvider value={data?.preferences ?? preferences}>
      {isError && <p role="alert" className="p-3 text-center md:ml-56">
        설정을 동기화하지 못했어요. <button className="text-link" onClick={() => void refetch()}>다시 시도</button>
      </p>}
      {children}
    </PreferencesProvider>
  </BudgetOwner>;
}
