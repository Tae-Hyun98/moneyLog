"use client";

import { useActionState } from "react";
import { authenticate } from "@/app/(auth)/actions";
import { Input } from "@/components/ui/input";

export function AuthForm() {
  const [state, submit, pending] = useActionState(authenticate, {});
  return (
    <form action={submit} className="space-y-5">
      <label>아이디
        <Input name="username" autoComplete="username" required maxLength={64}
          placeholder="아이디 입력" defaultValue={state.username}/>
      </label>
      <label>비밀번호
        <Input name="password" type="password" required autoComplete="current-password"
          placeholder="비밀번호 입력"/>
      </label>
      {state.error && <p role="alert" className="text-expense">{state.error}</p>}
      <button className="action min-h-[54px] w-full text-base" disabled={pending}>{pending ? "로그인 중…" : "로그인"}</button>
    </form>
  );
}
