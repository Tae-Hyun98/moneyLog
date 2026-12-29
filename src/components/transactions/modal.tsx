"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { LoadingStatus } from "@/components/ui/loading";
import { editorData } from "@/app/(dashboard)/transactions/editor-data";
import { CloseTransaction, OpenTransaction, type TransactionTarget } from "./trigger";
import { LedgerView } from "./ledger-view";

export function TransactionProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<TransactionTarget | null>(null);
  return <OpenTransaction value={setTarget}>
    {children}
    {target && <TransactionModal target={target} close={() => setTarget(null)}/>}
  </OpenTransaction>;
}

function TransactionModal({ target, close }: { target: TransactionTarget; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [data, setData] = useState<Awaited<ReturnType<typeof editorData>>>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    dialog.current?.showModal();
    let active = true;
    editorData(target.id, target.month, target.date).then(
      result => { if (active) setData(result); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [target]);

  return <dialog ref={dialog} className="transaction-modal m-auto w-[calc(100%-1rem)] max-w-lg rounded-3xl border bg-card p-4 text-foreground shadow-xl backdrop:bg-black/45 sm:p-6"
    aria-label={target.id ? "거래 상세 및 수정" : "빠른 기록"} onClose={event => {
      if (event.target === event.currentTarget) close();
    }}
    onCancel={event => {
      if (event.target === event.currentTarget && event.currentTarget.querySelector('[aria-busy="true"]')) event.preventDefault();
    }}>
    <CloseTransaction value={() => dialog.current?.close()}>
      {data ? <LedgerView {...data} view={target.id ? "edit" : "new"}/> :
        <div className="flex items-center justify-between gap-3">
          {failed ? <p role="alert">거래를 불러오지 못했습니다. 다시 시도해 주세요.</p> : <LoadingStatus label="거래를 불러오는 중이에요"/>}
          <button className="icon" aria-label="닫기" onClick={() => dialog.current?.close()}><X/></button>
        </div>}
    </CloseTransaction>
  </dialog>;
}
