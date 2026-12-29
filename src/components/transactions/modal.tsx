"use client";

import { useState, type ReactNode } from "react";
import { validMonth } from "@/lib/calendar";
import { validDate } from "@/lib/ledger";
import { OpenTransaction, type TransactionTarget } from "./trigger";
import { TransactionDialog } from "./transaction-dialog";
import { CachedLedger } from "./ledger-view";

export function TransactionProvider({ children, today }: { children: ReactNode; today: string }) {
  const [target, setTarget] = useState<TransactionTarget | null>(null);
  const current = today.slice(0, 7);
  const month = validMonth(target?.month) && target.month <= current ? target.month : current;
  const date = target?.date && validDate(target.date) && target.date.startsWith(month) && target.date <= today ? target.date : "";
  return <OpenTransaction value={setTarget}>
    {children}
    {target && <TransactionDialog detail={false} close={() => setTarget(null)}>
      <CachedLedger view="new" today={today} month={month} date={date}/>
    </TransactionDialog>}
  </OpenTransaction>;
}
