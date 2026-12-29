import { Suspense } from "react";
import { LoadingPanel } from "@/components/ui/loading";
import { getToday } from "@/lib/today";
import { validMonth } from "@/lib/calendar";
import { editorData } from "@/app/(dashboard)/transactions/editor-data";
import { loadTransactions } from "@/lib/supabase/transactions";
import { loadFixedExpenses } from "@/lib/supabase/fixed-expenses";
import { LedgerView, type Screen } from "./ledger-view";

export type LedgerPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

type Props = Partial<LedgerPageProps> & { view: Screen; id?: string; title?: string };

export async function Ledger({ view, id, title, searchParams }: Props) {
  const { iso } = await getToday();
  const query = await searchParams;
  const current = iso.slice(0, 7);
  const month = validMonth(query?.month) && query.month <= current ? query.month : current;
  return <Suspense key={id ?? month} fallback={<LoadingPanel view={view} toolbar={!!title}/>}>
    <LedgerData view={view} title={title} month={month} iso={iso} id={id} date={typeof query?.date === "string" ? query.date : ""}/>
  </Suspense>;
}

async function LedgerData({ view, month, iso, id, title, date }: Pick<Props, "view" | "id" | "title"> & { month: string; iso: string; date: string }) {
  if (view === "new" || view === "edit") {
    const data = await editorData(id, month, date);
    return <LedgerView view={view} {...data}/>;
  }
  const current = iso.slice(0, 7);
  const schedule = view === "scheduled" || view === "manage";
  const scope = view === "statistics" ? "statistics" : view === "dashboard" && month === current ? "dashboard" : "list";
  const [rows, expenses] = await Promise.all([
    loadTransactions(schedule ? current : month, scope, id),
    schedule || (view === "dashboard" && month === current) ? loadFixedExpenses() : null,
  ]);
  return <LedgerView view={view} title={title} id={id} today={iso} month={month} date="" rows={rows} expenses={expenses}/>;
}
