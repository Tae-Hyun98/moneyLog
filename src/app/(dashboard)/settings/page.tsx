import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Logout } from "@/components/auth/logout";
import { Profile } from "@/components/layout/profile";
import { pageMetadata } from "@/lib/metadata";
import { currentUser } from "@/lib/supabase/server";
import { BudgetPanel } from "@/components/budget/panel";
import { getToday } from "@/lib/today";
import { Card } from "@/components/ui/card";
import { ThemeSelect } from "@/components/layout/theme";
import { InstallApp } from "@/components/layout/install-app";

export const metadata = pageMetadata(
  "설정",
  "기본 예산과 월별 예산을 관리하고 화면 테마와 홈 화면 설치 방법을 확인하세요.",
  "/settings",
);

export default async function Settings() {
  const [today, user] = await Promise.all([getToday(), currentUser()]);
  return <>
    <h1 className="flex items-center gap-2"><Link className="icon -ml-2" href="/manage" aria-label="관리로"><ChevronLeft/></Link>설정</h1>
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="min-w-0 space-y-6">
        <section className="surface space-y-4">
          <h2>화면 모드</h2>
          <ThemeSelect/>
          <p className="hint">선택한 모드는 이 브라우저에 저장돼요.</p>
        </section>
        <Profile username={user?.username}/>
        <Card><BudgetPanel month={today.iso.slice(0, 7)}/></Card>
      </div>
      <div className="min-w-0 space-y-5">
        <InstallApp/>
        <details className="surface">
          <summary className="cursor-pointer text-lg font-bold">사용 안내</summary>
          <div className="hint mt-4 space-y-3 leading-relaxed">
            <p>하루 예산을 정한 뒤 가운데 + 버튼을 눌러 지출을 기록하세요. 오늘 남은 금액은 매일 자정에 한국 시간 기준으로 다시 계산해요.</p>
            <p>관리의 월 고정지출에서 정기 결제와 이번 달에 한 번 쓸 돈을 등록하세요. 결제 완료를 누르면 월 지출로 기록되고 하루 지갑은 그대로예요.</p>
            <p>내역에서 거래를 누르면 수정하거나 삭제할 수 있고, 월 전체를 선택하면 한 달 내역을 CSV로 저장할 수 있어요.</p>
          </div>
        </details>
        {user ? <Logout full/> : <div className="rounded-2xl bg-hover p-4">
          <p className="hint">체험용 가계부예요. 이 브라우저에만 저장됩니다.</p>
          <Link href="/login" className="text-link mt-2">시작 화면으로</Link>
        </div>}
      </div>
    </div>
  </>;
}
