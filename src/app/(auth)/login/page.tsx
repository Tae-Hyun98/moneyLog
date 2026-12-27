import { pageMetadata } from "@/lib/metadata";
import { AuthPanel } from "@/components/auth/auth-panel";

export const metadata = pageMetadata(
  "로그인",
  "원스냅 계정에 로그인해 저장한 가계부를 확인하세요.",
  "/login",
);

export default function Login() {
  return <AuthPanel/>;
}
