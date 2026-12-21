import assert from "node:assert/strict";
import test from "node:test";
import { dashboardMetrics } from "../src/lib/dashboard.ts";

const bill = { title: "통신비", amount: -100000, day: 31 };
const spend = (date, amount, title = "식비") => ({ date, amount, title });

test("거래가 없거나 수입만 있으면 일일 예산은 수입과 무관하다", () => {
  for (const rows of [[], [spend("2026-12-01", 3000000, "급여")]]) {
    const result = dashboardMetrics(rows, [], "2026-12-01", 310001);
    assert.equal(result.daily, 10000);
    assert.equal(result.forecast, 0);
    assert.equal(result.previousSpend, 0);
  }
});

test("오늘을 포함한 일수로 나누고 미등록 고정비만 차감한다", () => {
  const rows = [spend("2026-12-01", -900000)];
  const result = dashboardMetrics(rows, [bill], "2026-12-22", 1500000);
  assert.equal(result.remainingDays, 10);
  assert.equal(result.daily, 50000);
  assert.equal(result.forecast, 1368182);
  const paid = dashboardMetrics([...rows, { ...bill, date: "2026-12-05" }], [bill], "2026-12-22", 1500000);
  assert.equal(paid.reserved, 0);
  assert.equal(paid.daily, result.daily);
  assert.equal(paid.forecast, result.forecast);
});

test("동일한 고정비 두 건에 지출 하나를 중복 연결하지 않는다", () => {
  const result = dashboardMetrics([{ ...bill, date: "2026-12-05" }], [bill, bill], "2026-12-10", 150000);
  assert.equal(result.reserved, 100000);
  assert.equal(result.forecast, 200000);
  assert.equal(result.daily, 0);
  assert.equal(result.available, -50000);
});

test("예산 미설정과 미리 등록한 미래 지출을 구분한다", () => {
  const result = dashboardMetrics([spend("2026-12-25", -5000), { ...bill, date: "2026-12-31" }], [bill], "2026-12-10", null);
  assert.equal(result.daily, null);
  assert.equal(result.currentSpend, 0);
  assert.equal(result.forecast, 105000);
  assert.equal(result.reserved, 0);
});

test("연도 경계와 짧은 달의 비교 기간, 말일 결제일을 처리한다", () => {
  const rows = [spend("2026-12-01", -100), spend("2026-12-02", -200), spend("2027-01-01", -300)];
  const january = dashboardMetrics(rows, [], "2027-01-01", 0);
  assert.equal(january.previousSpend, 100);
  assert.equal(january.currentSpend, 300);
  const february = dashboardMetrics([], [bill], "2028-02-29", 150000);
  assert.equal(february.bills[0].due, 29);
  assert.equal(february.daily, 50000);
  const march = dashboardMetrics([spend("2028-03-30", -100)], [], "2028-03-31", 100);
  assert.equal(march.cutoff, 29);
  assert.equal(march.currentSpend, 0);
  assert.equal(march.forecast, 100);
});
