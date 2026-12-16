import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function AuthPanel({ signup = false }: { signup?: boolean }) {
  const title = signup ? "회원가입" : "로그인";
  return (
    <Card className="space-y-5">
      <h1>{title}</h1>
      <p className="hint">
        인증 화면 미리보기입니다. 실제 계정 정보는 입력하지 마세요.
      </p>
      <label>
        이메일
        <Input type="email" placeholder="name@example.com" />
      </label>
      <label>
        비밀번호
        <Input
          type="password"
          autoComplete={signup ? "new-password" : "current-password"}
        />
      </label>
      {signup && (
        <label>
          비밀번호 확인
          <Input type="password" autoComplete="new-password" />
        </label>
      )}
      <button className="action w-full" disabled>
        {title}
      </button>
      <div className="flex flex-wrap justify-between gap-3">
        <Link className="text-link" href={signup ? "/login" : "/signup"}>
          {signup ? "로그인" : "회원가입"}
        </Link>
        <Link className="text-link" href="/dashborad">대시보드 둘러보기</Link>
      </div>
    </Card>
  );
}
