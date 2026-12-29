"use client";

import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { EditorSkeleton } from "@/components/ui/loading";
import { editorData } from "@/app/(dashboard)/transactions/editor-data";
import { OpenTransaction, type TransactionTarget } from "./trigger";
import { TransactionDialog } from "./transaction-dialog";
import { LedgerView } from "./ledger-view";

export function TransactionProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<TransactionTarget | null>(null);
  return <OpenTransaction value={setTarget}>
    {children}
    {target && <TransactionModal target={target} close={() => setTarget(null)}/>}
  </OpenTransaction>;
}

function TransactionModal({ target, close }: { target: TransactionTarget; close: () => void }) {
  const [data, setData] = useState<Awaited<ReturnType<typeof editorData>>>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    editorData(target.id, target.month, target.date).then(
      result => { if (active) setData(result); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [target]);

  return <TransactionDialog detail={!!target.id} close={close}>
    {data ? <LedgerView {...data} view={target.id ? "edit" : "new"}/> :
      <div className="relative">
        {failed ? <p role="alert" className="pr-12">거래를 불러오지 못했습니다. 다시 시도해 주세요.</p> :
          <EditorSkeleton detail={!!target.id}/>}
        <button className="icon absolute right-0 top-0" aria-label="닫기" onClick={close}><X/></button>
      </div>}
  </TransactionDialog>;
}
