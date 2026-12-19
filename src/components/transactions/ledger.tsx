import { getToday } from "@/lib/today";
import { loadTransactions } from "@/lib/supabase/transactions";
import { LedgerView, type Screen } from "./ledger-view";

export async function Ledger({ view, id }: { view: Screen; id?: string }) {
  const { iso } = await getToday();
  const rows = await loadTransactions(iso, view, id);
  return <LedgerView view={view} id={id} today={iso} rows={rows}/>;
}
