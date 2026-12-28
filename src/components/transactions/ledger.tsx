import { getToday } from "@/lib/today";
import { validMonth } from "@/lib/calendar";
import { editorData } from "@/app/(dashboard)/transactions/editor-data";
import { Title } from "@/components/layout/title";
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
  if (view === "new" || view === "edit") {
    const data = await editorData(id, month, typeof query?.date === "string" ? query.date : "");
    return <LedgerView key={month} view={view} {...data}/>;
  }
  const schedule = view === "scheduled" || view === "manage";
  const [rows, expenses] = await Promise.all([
    loadTransactions(schedule ? current : month, schedule ? "list" : view, id),
    schedule || (view === "dashboard" && month === current) ? loadFixedExpenses() : null,
  ]);
  return <>
    {title && <Title today={iso} title={title} month={month} current={current}/>}
    <LedgerView key={month} view={view} id={id} today={iso} month={month} date="" rows={rows} expenses={expenses}/>
  </>;
}
