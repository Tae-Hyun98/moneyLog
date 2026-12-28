import Image from "next/image";
import { authConfig } from "@/lib/supabase/config";
import { masterAccount } from "@/lib/supabase/server";
import { getToday } from "@/lib/today";
import { AuthForm } from "./auth-form";
import { DemoStart } from "./demo-start";

export async function AuthPanel({ google }: { google?: string }) {
  return <div className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
    <div className="flex flex-col items-center gap-3 rounded-3xl px-2 py-2 md:gap-5 text-center md:bg-background md:py-16">
      <Image src="/wallet-calendar.svg" width={330} height={192} alt="" priority className="w-52 md:w-80"/>
      <h1 className="text-[27px] md:text-[32px] leading-tight">오늘, <span className="text-primary">얼마까지</span><br/>써도 될까요?</h1>
      <p className="leading-relaxed text-muted-foreground">한 달 예산만 정하면<br/>오늘 쓸 수 있는 돈을 알려드려요.</p>
    </div>
    <div className="md:px-3">
      {!authConfig() ? <DemoStart today={(await getToday()).iso}/> : await masterAccount() ? (
        <><h2 className="mb-5 text-xl">로그인</h2><AuthForm google={google}/></>
      ) : <p className="hint">이 환경에서는 로그인을 사용할 수 없습니다.</p>}
    </div>
  </div>;
}
