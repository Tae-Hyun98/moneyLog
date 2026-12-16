import { Card } from "@/components/ui/card";
import { ThemeSelect } from "@/components/layout/theme";

export default function Settings() {
  return <>
    <h1>설정</h1>
    <Card className="max-w-xl space-y-4">
      <ThemeSelect/>
      <p className="hint">선택한 모드는 이 브라우저에 저장됩니다.</p>
    </Card>
    <Card className="max-w-xl space-y-3"><h2>프로필</h2><p className="hint">예시 사용자 · demo@example.com</p></Card>
  </>;
}
