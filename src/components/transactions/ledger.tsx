import { Suspense } from "react";
import { LoadingPanel } from "@/components/ui/loading";
import { getToday } from "@/lib/today";
import { documentUser, loadPeriod } from "@/lib/supabase/ledger-start";
import { periods } from "@/lib/ledger-queries";
import { validDate } from "@/lib/ledger";
import { validMonth } from "@/lib/calendar";
import { editorData } from "@/app/(dashboard)/transactions/editor-data";
import { CachedLedger, LedgerView, type Screen } from "./ledger-view";

export type LedgerPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

type Props = Partial<LedgerPageProps> & { view: Screen; id?: string; title?: string };

export async function Ledger({ view, id, title, searchParams }: Props) {
  const { iso } = await getToday();
  const query = await searchParams;
  const current = iso.slice(0, 7);
  const month = validMonth(query?.month) && query.month <= current ? query.month : current;
  return <Suspense key={id ?? month} fallback={<LoadingPanel view={view} toolbar={!!title} past={month < current}/>}>
    <LedgerData view={view} title={title} month={month} iso={iso} id={id} date={typeof query?.date === "string" ? query.date : ""}/>
  </Suspense>;
}

async function LedgerData({ view, month, iso, id, title, date }: Pick<Props, "view" | "id" | "title"> & { month: string; iso: string; date: string }) {
  if (view === "edit") {
    const data = await editorData(id, month, date);
    return <LedgerView view={view} {...data}/>;
  }
  const selected = validDate(date) && date.startsWith(month) && date <= iso ? date : "";
  const user = view === "dashboard" ? await documentUser() : null;
  const [end] = periods(iso.slice(0, 7), month, false);
  const initial = user ? loadPeriod(user, end).catch(() => null) : undefined;
  return <CachedLedger initial={initial} view={view} title={title} today={iso} month={month} date={selected}/>;
}
