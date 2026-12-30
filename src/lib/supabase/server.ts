import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { readPreferences } from "@/lib/preferences";
import { cookieBase, rememberKey, sessionOptions } from "./session-cookies";
import { authConfig } from "./config";

export async function authClient(writable = false, until?: number) {
  const config = authConfig();
  if (!config) return null;
  const jar = await cookies();
  const expiry = until ?? Number(jar.get(rememberKey)?.value);
  return createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, sameSite: "lax" },
    cookies: {
      getAll: () => jar.getAll(),
      setAll(items) {
        // 렌더링 중의 쿠키 갱신은 proxy.ts에서 처리합니다.
        if (writable) {
          for (const { name, value, options } of items) {
            jar.set(name, value, sessionOptions(options, expiry, name.includes("-code-verifier")));
          }
        }
      },
    },
  });
}

export async function setRemembered(until: number) {
  const jar = await cookies();
  if (until) jar.set(rememberKey, String(until), sessionOptions(cookieBase, until));
  else jar.delete(rememberKey);
}

export async function masterAccount() {
  const username = process.env.MONEYLOG_MASTER_ID;
  const uid = process.env.MONEYLOG_AUTH_UID;
  const email = process.env.MONEYLOG_AUTH_EMAIL;
  if (!username || !uid || !email) return null;
  if (process.env.NODE_ENV === "production" && process.env.VERCEL_ENV === "production") {
    return { username, uid, email, local: null };
  }
  if (process.env.NODE_ENV !== "development") return null;
  const host = (await headers()).get("host") ?? "";
  if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)) return null;
  const password = process.env.MONEYLOG_MASTER_PASSWORD;
  const authPassword = process.env.MONEYLOG_AUTH_PASSWORD;
  if (!password || !authPassword) return null;
  return { username, uid, email, local: { password, authPassword } };
}

export const currentUser = cache(async () => {
  const [client, master] = await Promise.all([authClient(), masterAccount()]);
  if (!client || !master) return null;
  const { data, error } = await client.auth.getUser();
  return !error && data.user?.id === master.uid ? {
    googleLinked: data.user.identities?.some(identity => identity.provider === "google") ?? false,
    id: master.uid, username: master.username, preferences: readPreferences(data.user.user_metadata),
  } : null;
});

export type VerifiedUser = NonNullable<Awaited<ReturnType<typeof currentUser>>>;
