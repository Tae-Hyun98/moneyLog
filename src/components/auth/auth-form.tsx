"use client";

import { GoogleButton } from "./google-button";
import { useActionState, useState } from "react";
import { authenticate } from "@/app/(auth)/actions";
import { Input } from "@/components/ui/input";

export function AuthForm({ google }: { google?: string }) {
  const [remember, setRemember] = useState(false);
  const [state, submit, pending] = useActionState(authenticate, {});
  return <>
    <form action={submit} className="space-y-4">
      <label>아이디
        <Input name="username" autoComplete="username" required maxLength={64}
          placeholder="아이디 입력" defaultValue={state.username}/>
      </label>
      <label>비밀번호
        <Input name="password" type="password" required autoComplete="current-password"
          placeholder="비밀번호 입력"/>
      </label>
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2">
        <input name="remember" type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)}
          className="size-5 shrink-0 cursor-pointer accent-primary"/>
        자동 로그인 <span className="hint">이 기기에서 30일간</span>
      </label>
      {state.error && <p role="alert" className="text-expense">{state.error}</p>}
      <button className="action min-h-[54px] w-full text-base" disabled={pending}>{pending ? "로그인 중…" : "로그인"}</button>
    </form>
    <div className="hint my-5 flex items-center gap-3 text-xs before:flex-1 before:border-t after:flex-1 after:border-t">또는</div>
    <GoogleButton remember={remember} status={google}/>
  </>;
}
