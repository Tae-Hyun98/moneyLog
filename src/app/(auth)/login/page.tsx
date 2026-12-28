import { pageMetadata } from "@/lib/metadata";
import { AuthPanel } from "@/components/auth/auth-panel";

export const metadata = pageMetadata(
  "로그인",
  "원스냅 계정에 로그인해 저장한 가계부를 확인하세요.",
  "/login",
);

export default async function Login({ searchParams }: { searchParams: Promise<{ google?: string }> }) {
  return <AuthPanel google={(await searchParams).google}/>;
}
