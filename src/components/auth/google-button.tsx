"use client";

import { useFormStatus } from "react-dom";
import { startGoogle } from "@/app/(auth)/google";

function Submit({ linking }: { linking: boolean }) {
  const { pending } = useFormStatus();
  return <button type="submit" className="flex min-h-[52px] w-full items-center justify-center gap-3 rounded-[14px] border bg-white px-3 text-base font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60" disabled={pending}>
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5 5 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.05-3.71 1.05-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"/>
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.15a11 11 0 0 0 0 9.88l3.69-2.84Z"/>
      <path fill="#EA4335" d="M12 5.37c1.62 0 3.07.56 4.21 1.65l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.85 6.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37Z"/>
    </svg>
    {pending ? "연결 중…" : linking ? "Google 계정 연결" : "Google로 로그인"}
  </button>;
}

export function GoogleButton({ linking = false, remember = false, status }: {
  linking?: boolean; remember?: boolean; status?: string;
}) {
  const message = status === "disabled" ? "Google 로그인이 아직 활성화되지 않았어요. 아이디로 로그인해 주세요."
    : status === "denied" ? "이 가계부에 연결된 Google 계정으로 로그인해 주세요."
    : status === "failed" ? linking ? "Google 계정 연결에 실패했어요. 연결 설정을 확인한 뒤 다시 시도해 주세요."
      : "Google 로그인에 실패했어요. 처음이라면 아이디로 로그인한 뒤 설정에서 계정을 연결해 주세요." : "";
  return <form action={startGoogle} className="space-y-3">
    <input type="hidden" name="intent" value={linking ? "link" : "login"}/>
    <input type="hidden" name="remember" value={remember ? "on" : "off"}/>
    <Submit linking={linking}/>
    {message && <p role="alert" className="hint">{message}</p>}
  </form>;
}
