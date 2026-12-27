import Link from "next/link";
import { Card } from "@/components/ui/card";
import { authConfig } from "@/lib/supabase/config";
import { masterAccount } from "@/lib/supabase/server";
import { AuthForm } from "./auth-form";

export async function AuthPanel() {
  return (
    <Card className="space-y-5">
      <h1>로그인</h1>
      {!authConfig() ? (
        <Link className="action w-full" href="/dashborad">데모 둘러보기</Link>
      ) : await masterAccount() ? (
        <AuthForm/>
      ) : (
        <p className="hint">이 환경에서는 로그인을 사용할 수 없습니다.</p>
      )}
    </Card>
  );
}
