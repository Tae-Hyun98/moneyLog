import { NextResponse, type NextRequest } from "next/server";
import { authClient } from "@/lib/supabase/server";
import { oauthKey, rememberKey } from "@/lib/supabase/session-cookies";
import { authConfig } from "@/lib/supabase/config";

export async function POST(request: NextRequest) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return new Response(null, { status: 403 });
  }
  const config = authConfig();
  const client = await authClient(true);
  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: "/login", "Cache-Control": "no-store" },
  });
  response.cookies.delete(rememberKey);
  response.cookies.delete(oauthKey);
  if (config && client) {
    await client.auth.signOut({ scope: "local" }).catch(() => null);
    // 원격 세션 만료 여부와 관계없이 이 프로젝트의 인증 쿠키만 제거합니다.
    const key = "sb-" + new URL(config.url).hostname.split(".")[0] + "-auth-token";
    for (const { name } of request.cookies.getAll()) {
      if (name === key || (name.startsWith(key + "-") && name.endsWith("-code-verifier")) || name.startsWith(key + ".")) response.cookies.delete(name);
    }
  }
  return response;
}
