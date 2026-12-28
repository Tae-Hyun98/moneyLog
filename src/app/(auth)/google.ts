"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { siteUrl } from "@/lib/metadata";
import { authConfig } from "@/lib/supabase/config";
import { authClient, currentUser, masterAccount } from "@/lib/supabase/server";
import { cookieBase, oauthKey } from "@/lib/supabase/session-cookies";

export async function startGoogle(form: FormData) {
  const linking = form.get("intent") === "link";
  const page = linking ? "/settings" : "/login";
  const master = await masterAccount();
  const config = authConfig();
  const client = await authClient(true);
  if (!master || !config || !client) redirect("/login?google=failed");
  if (linking && !(await currentUser())) redirect("/login?google=failed");

  const origin = master.local ? "http://" + (await headers()).get("host") : siteUrl;
  const settings = await fetch(config.url + "/auth/v1/settings", {
    headers: { apikey: config.key }, cache: "no-store", signal: AbortSignal.timeout(6000),
  }).then(response => response.ok ? response.json() : null).catch(() => null);
  if (!settings) redirect(page + "?google=failed");
  if (!settings.external?.google) redirect(page + "?google=disabled");

  const options = {
    redirectTo: origin + "/auth/callback",
    skipBrowserRedirect: true,
    queryParams: { prompt: "select_account" },
  };
  const request = { provider: "google", options } as const;
  const result = await (linking
    ? client.auth.linkIdentity(request)
    : client.auth.signInWithOAuth(request)).catch(() => null);
  if (!result?.data.url || result.error) redirect(page + "?google=failed");

  const flow = linking ? "link" : form.get("remember") === "on" ? "remember" : "session";
  (await cookies()).set(oauthKey, flow, { ...cookieBase, maxAge: 600 });
  redirect(result.data.url);
}
