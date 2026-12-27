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
    <h1>설정</h1>
    <Card className="max-w-xl"><BudgetPanel month={today.iso.slice(0, 7)}/></Card>
    <Card className="max-w-xl space-y-4">
      <ThemeSelect/>
      <p className="hint">선택한 모드는 이 브라우저에 저장됩니다.</p>
    </Card>
    <Card className="max-w-xl space-y-3"><h2>프로필</h2><p className="hint break-all">{user ? user.username : "예시 사용자 · demo@example.com"}</p></Card>
    <InstallApp/>
  </>;
}
