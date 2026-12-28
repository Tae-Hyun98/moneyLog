import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { authClient, currentUser, masterAccount, setRemembered } from "@/lib/supabase/server";
import { oauthKey, rememberedUntil } from "@/lib/supabase/session-cookies";

function finish(path: string) {
  return new NextResponse(null, {
    status: 303,
    headers: { Location: path, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  });
}

export async function GET(request: NextRequest) {
  const jar = await cookies();
  const flow = jar.get(oauthKey)?.value;
  jar.delete(oauthKey);
  const code = request.nextUrl.searchParams.get("code");
  const linking = flow === "link";
  const failure = linking ? "/settings?google=failed" : "/login?google=failed";
  if (!code || (!linking && flow !== "remember" && flow !== "session")) return finish(failure);
  const master = await masterAccount();
  if (!master || (linking && !(await currentUser()))) return finish("/login?google=failed");

  const until = linking ? undefined : rememberedUntil(flow === "remember");
  const client = await authClient(true, until);
  if (!client) return finish(failure);
  const result = await client.auth.exchangeCodeForSession(code).catch(() => null);
  if (!result?.data.session || result.error) return finish(failure);
  if (result.data.user?.id !== master.uid) {
    await client.auth.signOut({ scope: "local" }).catch(() => null);
    return finish("/login?google=denied");
  }
  if (until !== undefined) await setRemembered(until);
  return finish(linking ? "/settings" : "/dashborad");
}
