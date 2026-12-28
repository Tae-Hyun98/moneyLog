import type { CookieOptions } from "@supabase/ssr";

export const rememberKey = "wonsnap-remember";
export const oauthKey = "wonsnap-oauth";
export const cookieBase = {
  path: "/", httpOnly: true, sameSite: "lax", secure: process.env.VERCEL_ENV === "production",
} as const;

const duration = 30 * 24 * 60 * 60;

export function rememberedUntil(checked: boolean) {
  return checked ? Date.now() + duration * 1000 : 0;
}

// 토큰이 갱신돼도 최초 로그인 때 선택한 보관 기간을 연장하지 않습니다.
export function sessionOptions(options: CookieOptions, until: number, verifier = false): CookieOptions {
  const result = { ...options, ...cookieBase };
  if (options.maxAge === 0) return result;
  delete result.expires;
  delete result.maxAge;
  const remaining = Math.ceil((until - Date.now()) / 1000);
  if (verifier) result.maxAge = 600;
  else if (remaining > 0 && remaining <= duration) result.maxAge = remaining;
  return result;
}
