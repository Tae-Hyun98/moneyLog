import { Banknote, ChevronRight, CircleHelp } from "lucide-react";
import { DailyButton } from "@/components/dashboard/daily-wallet";
import { Ledger } from "@/components/transactions/ledger";
import Link from "next/link";
import { GoogleButton } from "@/components/auth/google-button";
import { Logout } from "@/components/auth/logout";
import { Profile } from "@/components/layout/profile";
import { pageMetadata } from "@/lib/metadata";
import { currentUser } from "@/lib/supabase/server";
import { BudgetPanel } from "@/components/budget/panel";
import { getToday } from "@/lib/today";
import { ThemeSelect } from "@/components/layout/theme";
import { InstallApp } from "@/components/layout/install-app";

export const metadata = pageMetadata(
  "설정",
  "기본 예산과 월별 예산을 관리하고 화면 테마와 홈 화면 설치 방법을 확인하세요.",
  "/settings",
);

export default async function Settings({ searchParams }: { searchParams: Promise<{ google?: string }> }) {
  const [today, user] = await Promise.all([getToday(), currentUser()]);
  return <>
    <div className="flex items-center justify-between"><h1>설정</h1><a href="#help" className="icon" aria-label="사용 안내"><CircleHelp size={21}/></a></div>
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="min-w-0 space-y-6">
        <Profile username={user?.username}/>
        <section className="surface">
          <h2 className="hint mb-2">예산과 지출</h2>
          <BudgetPanel menu month={today.iso.slice(0, 7)}/>
          <Ledger view="manage"/>
          <DailyButton/>
          <Link className="menu-row" href="/plan?section=salary">
            <span><Banknote/></span>급여 계산
            <span className="hint flex items-center gap-1">실수령액 보기<ChevronRight/></span>
          </Link>
          <Link href="/?setup=1" className="text-link mt-3 inline-flex min-h-11 items-center text-sm">처음 설정 다시 보기</Link>
        </section>
      </div>
      <div className="min-w-0 space-y-6">
        <section className="surface space-y-4">
          <h2 className="hint">화면 모드</h2>
          <ThemeSelect/>
        </section>
        {user && <section className="surface space-y-3">
          <h2>Google 계정</h2>
          {user.googleLinked ? <p className="hint">Google로 로그인할 수 있어요.</p> : <>
            <p className="hint">본인의 Google 계정을 연결하면 같은 가계부를 열 수 있어요.</p>
            <GoogleButton linking status={(await searchParams).google}/>
          </>}
        </section>}
        <InstallApp/>
        <details id="help" className="surface">
          <summary className="cursor-pointer text-lg font-bold">사용 안내</summary>
          <div className="hint mt-4 space-y-3 leading-relaxed">
            <p>월 예산을 정한 뒤 홈에서 지출 기록하기를 누르세요. 남은 생활비를 오늘부터 말일까지 나눠 하루 한도를 계산해요.</p>
            <p>월 고정지출에서 정기 결제와 이번 달에 한 번 쓸 돈을 등록하세요. 결제 완료를 누르면 월 지출로 기록되고 이미 반영한 예정액을 다시 차감하지 않아요.</p>
            <p>내역에서 거래를 누르면 수정하거나 삭제할 수 있고, 월 전체를 선택하면 한 달 내역을 CSV로 저장할 수 있어요.</p>
          </div>
        </details>
        {user ? <Logout full/> : <div className="rounded-2xl bg-hover p-4">
          <p className="hint">체험용 가계부예요. 이 브라우저에만 저장됩니다.</p>
          <Link href="/login" className="text-link mt-2 inline-flex min-h-11 items-center">시작 화면으로</Link>
        </div>}
      </div>
    </div>
  </>;
}
