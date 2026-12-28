import assert from "node:assert/strict";
import test from "node:test";
import { rememberedUntil, sessionOptions } from "../src/lib/supabase/session-cookies.ts";

const persistent = { maxAge: 31536000, expires: new Date("2035-01-01") };

test("자동 로그인을 선택하지 않으면 브라우저 세션 쿠키를 사용한다", () => {
  for (const expiry of [undefined, NaN, rememberedUntil(false)]) {
    const cookie = sessionOptions(persistent, expiry);
    assert.equal(cookie.maxAge, undefined);
    assert.equal(cookie.expires, undefined);
    assert.equal(cookie.httpOnly, true);
    assert.equal(cookie.sameSite, "lax");
  }
});

test("자동 로그인은 최대 30일이고 갱신 시 잔여 기간만 적용한다", () => {
  const until = rememberedUntil(true);
  assert.equal(sessionOptions(persistent, until).maxAge, 2592000);
  assert.equal(sessionOptions(persistent, until - 86400000).maxAge, 2505600);
  assert.equal(sessionOptions(persistent, until, true).maxAge, 600);
});

test("로그아웃과 PKCE 인증 완료 시 쿠키 삭제 지시를 유지한다", () => {
  for (const verifier of [true, false]) {
    assert.equal(sessionOptions({ maxAge: 0 }, rememberedUntil(true), verifier).maxAge, 0);
  }
});
