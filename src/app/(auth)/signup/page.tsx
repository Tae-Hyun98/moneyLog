import { pageMetadata } from "@/lib/metadata";
import { redirect } from "next/navigation";

export const metadata = pageMetadata(
  "회원가입 안내",
  "현재 회원가입은 중단되어 로그인 화면으로 이동합니다.",
  "/login",
);

export default function Signup() {
  redirect("/login");
}
