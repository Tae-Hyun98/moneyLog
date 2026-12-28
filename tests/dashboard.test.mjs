import assert from "node:assert/strict";
import test from "node:test";
import { dashboardMetrics, dailyWallet } from "../src/lib/dashboard.ts";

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

test("변경된 결제액은 해당 고정비에만 연결하고 실제 금액으로 예산을 계산한다", () => {
  const today = "2026-12-22";
  const expenses = [bill, bill, { ...bill, amount: -80000 }].map((item, i) => ({ ...item, id: String(i) }));
  const metrics = rows => dashboardMetrics(rows, expenses, today, 500000);
  const fixed_expense_id = expenses[1].id;
  const row = { ...spend(today, -80000, "수정한 거래명"), fixed_expense_id, memo: "개인 메모" };
  const paid = metrics([row]);
  assert.equal(paid.bills.find(item => item.id === fixed_expense_id).match, row);
  assert.equal(paid.reserved, 180000);
  assert.equal(paid.daily, 24000);
  assert.equal(paid.forecast, 260000);
  assert.equal(metrics([{ ...row, date: "2026-11-22" }]).reserved, 280000);
  assert.equal(metrics([row, spend(today, -100000, bill.title)]).reserved, 80000);
});

test("하루 지갑에는 오늘 쓴 생활비만 반영하고 고정비를 이중 차감하지 않는다", () => {
  const today = "2026-12-22";
  const rows = [
    spend("2026-12-21", -5000), spend("2026-12-23", -4000),
    spend(today, 200000), spend(today, -14500),
    { ...spend(today, -93000), fixed_expense_id: "phone" },
    spend(today, -12000, "구독료"), spend(today, -12000, "구독료"),
  ];
  const plans = [{ ...bill, id: "phone" }, { title: "구독료", amount: -12000 }];
  for (const budget of [null, 10000, 200000]) {
    assert.equal(dashboardMetrics(rows, plans, today, budget).todaySpent, 26500);
  }
  assert.equal(dashboardMetrics([], [], today, null).todaySpent, 0);
  assert.equal(dashboardMetrics([spend(today, 500)], [], today, null).todaySpent, 0);
  assert.equal(dashboardMetrics(rows, plans, "2027-01-01", null).todaySpent, 0);
});

test("일회성 지출은 지정한 월에만 빼두고 반복 지출은 해가 바뀌어도 유지한다", () => {
  const plans = [bill, { title: "약속", month: "2026-12", amount: -30000, day: 22 }];
  const dec = dashboardMetrics([], plans, "2026-12-22", 200000);
  assert.equal(dec.reserved, 130000);
  assert.equal(dec.daily, 7000);
  const jan = dashboardMetrics([], plans, "2027-01-01", 200000);
  assert.equal(jan.reserved, 100000);
  assert.equal(jan.bills.length, 1);
});

test("오늘 지출은 자동 한도를 바꾸지 않고 남은 금액만 줄인다", () => {
  const today = "2026-12-28";
  const rows = [spend(today, -12000)];
  const metrics = dashboardMetrics(rows, [bill], today, 300000);
  assert.deepEqual(dailyWallet(metrics, null), { automatic: 50000, cap: 50000, left: 38000 });
  const paid = dashboardMetrics([...rows, spend(today, -100000, "통신비")], [bill], today, 300000);
  assert.deepEqual(dailyWallet(paid, null), dailyWallet(metrics, null));
  assert.equal(dailyWallet(metrics, 30000).left, 18000);
  assert.equal(dailyWallet(metrics, 60000).left, 38000);
  assert.equal(dailyWallet(metrics, 10000).left, -2000);
});

test("월 예산 미설정, 연말, 초과 지출을 구분한다", () => {
  const rows = [spend("2026-12-31", -5000)];
  const calculate = (budget, limit = null) => dailyWallet(dashboardMetrics(rows, [], "2026-12-31", budget), limit).left;
  assert.equal(calculate(null), null);
  assert.equal(calculate(null, 30000), 25000);
  assert.equal(calculate(3000), -2000);
  assert.equal(calculate(10000), 5000);
  assert.equal(dailyWallet(dashboardMetrics(rows, [], "2027-01-01", 310000), null).left, 10000);
});
