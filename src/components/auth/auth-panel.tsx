import Link from "next/link";
import { Card } from "@/components/ui/card";
import { authConfig } from "@/lib/supabase/config";
import { localMaster } from "@/lib/supabase/server";
import { AuthForm } from "./auth-form";

export async function AuthPanel() {
  return (
    <Card className="space-y-5">
      <h1>로그인</h1>
      {!authConfig() ? (
        <Link className="action w-full" href="/dashborad">데모 둘러보기</Link>
      ) : await localMaster() ? (
        <AuthForm/>
      ) : (
        <p className="hint">현재 로그인은 로컬 개발 환경에서만 사용할 수 있습니다.</p>
      )}
    </Card>
  );
}
