import type { Transaction } from "../types/transaction";

function textCell(value: string) {
  // 스프레드시트가 거래명과 메모를 수식으로 해석하지 않도록 처리합니다.
  const safe = /^[\s\u0000-\u001f]*[=+@\-＝＋＠－]/u.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function transactionCsv(rows: Transaction[], isSample: (id: string) => boolean) {
  const lines = rows.map(row => [
    row.date, row.amount > 0 ? "수입" : "지출", textCell(row.title),
    textCell(row.category), row.amount, textCell(row.memo),
    row.fixed_expense_id ? "예" : "아니요", isSample(row.id) ? "예" : "아니요",
  ].join(","));
  return "\uFEFF거래일,유형,거래명,카테고리,금액(원),메모,고정비,예시 거래\r\n" + lines.join("\r\n");
}
