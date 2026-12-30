import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { rememberKey, sessionOptions } from "@/lib/supabase/session-cookies";
import { authConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  const config = authConfig();
  if (!config) return NextResponse.next();

  const expiry = Number(request.cookies.get(rememberKey)?.value);
  let response = NextResponse.next({ request });
  const client = createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, sameSite: "lax" },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items, headers) {
        for (const { name, value } of items) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of items) response.cookies.set(name, value, sessionOptions(options, expiry, name.includes('-code-verifier')));
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });
  await client.auth.getClaims();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico$|manifest\\.webmanifest$|robots\\.txt$|sitemap\\.xml$|wallet(?:-calendar)?\\.svg$|wonsnap-share\\.png$|(?:moneylog|wonsnap)-(?:180|192|512)\\.png$).*)"],
};
