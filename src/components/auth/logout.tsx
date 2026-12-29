"use client";

import { useRef } from "react";
import { LogOut } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export function Logout({ full = false }: { full?: boolean }) {
  const client = useQueryClient();
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className={full ? "flex min-h-12 w-full items-center justify-center gap-2 font-semibold text-expense" : "icon relative"}
      aria-label="로그아웃" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      <LogOut size={18}/>{full ? "로그아웃" : <span aria-hidden="true" className="icon-tooltip">로그아웃</span>}
    </button>
    <dialog ref={dialog} className="sheet" aria-label="로그아웃 확인">
      <h2>로그아웃할까요?</h2>
      <p className="hint">다시 로그인하면 저장한 가계부를 이어서 볼 수 있어요.</p>
      <form action="/logout" method="post" onSubmit={() => client.clear()} className="flex justify-end gap-5">
        <button type="button" onClick={() => dialog.current?.close()}>취소</button>
        <button type="submit" className="action">로그아웃</button>
      </form>
    </dialog>
  </>;
}
