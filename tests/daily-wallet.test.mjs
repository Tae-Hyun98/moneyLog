import assert from "node:assert/strict";
import test from "node:test";
import { readPreferences } from "../src/lib/preferences.ts";
import { calculatePlan, emptyPlan, expenseError } from "../src/lib/monthly-plan.ts";

test("하루 예산과 표시 이름을 읽을 때 범위와 타입을 확인한다", () => {
  for (const value of [undefined, -1000, 0, 1.5, "50000", 1e12]) {
    assert.equal(readPreferences({ wonsnap_daily: value }).daily, null);
  }
  assert.deepEqual(readPreferences({ wonsnap_daily: 30000, wonsnap_nickname: "  하루 " }), { daily: 30000, nickname: "하루" });
});

test("한 번만 쓸 돈은 매월 급여에서 뺄 고정비에 포함하지 않는다", () => {
  const recurring = { title: "월세", amount: -500000 };
  const once = { title: "여행", amount: -160000, month: "2026-12" };
  assert.equal(expenseError([recurring, once]), null);
  assert.ok(expenseError([{ ...once, month: "2026-13" }]));
  assert.equal(calculatePlan({ ...emptyPlan, expenses: [recurring, once] }).fixed, 500000);
});
