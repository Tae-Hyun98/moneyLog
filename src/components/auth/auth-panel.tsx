import Image from "next/image";
import { authConfig } from "@/lib/supabase/config";
import { masterAccount } from "@/lib/supabase/server";
import { getToday } from "@/lib/today";
import { AuthForm } from "./auth-form";
import { DemoStart } from "./demo-start";

export async function AuthPanel() {
  return <div className="grid items-center gap-8 md:grid-cols-2">
    <div className="flex flex-col items-center gap-5 rounded-3xl px-2 py-5 text-center md:bg-background md:py-16">
      <div className="grid size-36 place-items-center rounded-full bg-accent">
        <Image src="/wallet.svg" width={126} height={115} alt="" priority/>
      </div>
      <h1 className="text-[32px] leading-tight">오늘, 얼마까지<br/>써도 될까요?</h1>
      <p className="leading-relaxed text-muted-foreground">하루 예산을 정하고 돈을 쓸 때마다<br/>남은 생활비를 확인하세요.</p>
    </div>
    <div className="md:px-3">
      {!authConfig() ? <DemoStart today={(await getToday()).iso}/> : await masterAccount() ? (
        <><h2 className="mb-5 text-xl">로그인</h2><AuthForm/></>
      ) : <p className="hint">이 환경에서는 로그인을 사용할 수 없습니다.</p>}
    </div>
  </div>;
}
