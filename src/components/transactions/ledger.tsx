import { getToday } from "@/lib/today";
import { loadTransactions } from "@/lib/supabase/transactions";
import { loadFixedExpenses } from "@/lib/supabase/fixed-expenses";
import { LedgerView, type Screen } from "./ledger-view";

export async function Ledger({ view, id }: { view: Screen; id?: string }) {
  const { iso } = await getToday();
  const [rows, expenses] = await Promise.all([
    loadTransactions(iso, view, id),
    view === "dashboard" ? loadFixedExpenses() : null,
  ]);
  return <LedgerView view={view} id={id} today={iso} rows={rows} expenses={expenses}/>;
}
