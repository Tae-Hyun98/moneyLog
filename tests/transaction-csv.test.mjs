import test from "node:test";
import assert from "node:assert/strict";
import { transactionCsv } from "../src/lib/transaction-csv.ts";

const row = {
  id: "internal-id", fixed_expense_id: "private-id", date: "2026-12-10",
  title: '구독, "월간"', category: "기타", amount: -15500, memo: "첫 줄\n둘째 줄",
};

test("한글 인코딩, 따옴표, 줄바꿈, 부호, 고정비 및 예시 구분을 보존한다", () => {
  const csv = transactionCsv([row, { ...row, id: "1", amount: 500, fixed_expense_id: null }], id => id === "1");
  assert.ok(csv.startsWith("\uFEFF거래일"));
  assert.ok(csv.includes('지출,"구독, ""월간""","기타",-15500,"첫 줄\n둘째 줄",예,아니요\r\n'));
  assert.ok(csv.includes("수입,"));
  assert.ok(csv.endsWith("아니요,예"));
  assert.doesNotMatch(csv, /internal-id|private-id/);
});

test("거래명과 메모의 수식 시작 문자를 텍스트로 처리한다", () => {
  for (const value of ["=1+1", " +1", "-1", "\t@SUM(A1)", "＝1"]) {
    const csv = transactionCsv([{ ...row, title: value, memo: value }], () => false);
    assert.equal(csv.split('"' + "'" + value + '"').length, 3);
  }
});
