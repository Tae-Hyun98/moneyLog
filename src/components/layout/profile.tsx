"use client";
import { LoadingDots } from "@/components/ui/loading";
import { useRef, useState } from "react";
import { UserRound } from "lucide-react";
import { usePreferences } from "./preferences";

export function Profile({ username }: { username?: string }) {
  const { nickname, save, ready } = usePreferences();
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const name = nickname || username || "체험 사용자";
  return <div className="flex items-center gap-4 rounded-3xl bg-accent p-5">
    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-card text-primary"><UserRound/></span>
    <div className="min-w-0 flex-1"><h2 className="break-all">{ready ? name : <LoadingDots/>}</h2><p className="hint">{username ? "로그인 계정" : "체험 계정"}</p></div>
    <button className="text-link" onClick={() => { setMessage(""); dialog.current?.showModal(); }}>프로필</button>
    <dialog ref={dialog} onClose={event => event.currentTarget.querySelector("form")?.reset()} className="sheet" aria-label="프로필 변경">
      <h2>프로필</h2>
      <form className="space-y-5" onSubmit={async event => {
        event.preventDefault();
        const value = String(new FormData(event.currentTarget).get("nickname")).trim();
        if (!value) return setMessage("이름을 입력해 주세요.");
        setPending(true);
        const error = await save("nickname", value);
        setPending(false);
        if (error) setMessage(error);
        else dialog.current?.close();
      }}>
        <label>표시 이름<input name="nickname" key={name} maxLength={20} required defaultValue={name}/></label>
        <p className="hint">{username ? "로그인 아이디는 그대로 유지돼요." : "이 브라우저에만 저장돼요."}</p>
        {message && <p className="text-expense" role="alert">{message}</p>}
        <div className="flex justify-end gap-6">
          <button type="button" onClick={() => dialog.current?.close()}>취소</button>
          <button disabled={pending} className="action">{pending ? "저장 중…" : "저장"}</button>
        </div>
      </form>
    </dialog>
  </div>;
}
