import { useEffect, useRef, type ReactNode } from "react";
import { CloseTransaction } from "./trigger";

export function TransactionDialog({ detail, close, children }: {
  detail: boolean; close: () => void; children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="transaction-modal m-auto w-[calc(100%-1rem)] max-w-lg rounded-3xl border bg-card p-4 text-foreground shadow-xl backdrop:bg-black/45 sm:p-6"
    aria-label={detail ? "거래 상세 및 수정" : "빠른 기록"} onClose={event => {
      if (event.target === event.currentTarget) close();
    }}
    onCancel={event => {
      if (event.target === event.currentTarget && event.currentTarget.querySelector('[aria-busy="true"]')) event.preventDefault();
    }}>
    <CloseTransaction value={() => dialog.current?.close()}>{children}</CloseTransaction>
  </dialog>;
}
