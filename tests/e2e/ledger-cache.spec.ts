import { expect, test } from "@playwright/test";
import { focusManager, QueryClient, QueryObserver } from "@tanstack/react-query";
import { createLedgerClient, periods, settingsQuery, transactionsQuery, updateTransactions } from "../../src/lib/ledger-queries";

test("홈 첫 조회는 서버 결과를 사용하고 재조회와 계정·기간 불일치 시 API를 사용한다", async () => {
  const original = globalThis.fetch;
  const client = createLedgerClient();
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return Response.json({ owner: "a", rows: [{ id: "fresh" }] });
  };
  try {
    const period = { owner: "a", end: "2027-01", rows: [] };
    const rows = transactionsQuery("a", period.end, Promise.resolve(period));
    const settings = settingsQuery("a", Promise.resolve({
      owner: "a", expenses: [], budget: { owner: "a", values: {} },
      preferences: { nickname: "", daily: null },
    }));
    await Promise.all([client.fetchQuery(rows), client.fetchQuery(settings)]);
    expect(calls).toBe(0);
    await client.invalidateQueries();
    expect(await client.fetchQuery(rows)).toEqual([{ id: "fresh" }]);
    for (const input of [{ ...period, owner: "b" }, { ...period, end: "2026-07" }, null]) {
      client.clear();
      expect(await client.fetchQuery(transactionsQuery("a", period.end, Promise.resolve(input)))).toEqual([{ id: "fresh" }]);
    }
    expect(calls).toBe(4);
  } finally {
    client.clear();
    globalThis.fetch = original;
  }
});

test("조회 구간 경계와 연도를 넘어도 월별 통계가 겹치지 않는다", () => {
  expect(periods("2027-01", "2027-01", true)).toEqual(["2027-01"]);
  expect(periods("2027-01", "2026-08", false)).toEqual(["2027-01"]);
  expect(periods("2027-01", "2026-08", true)).toEqual(["2027-01", "2026-07"]);
  expect(periods("2027-01", "2026-07", true)).toEqual(["2026-07"]);
});

test("저장한 거래만 갱신하고 다른 계정과 이전 달의 내역을 구분한다", async () => {
  const client = new QueryClient();
  const current = transactionsQuery("a", "2027-01").queryKey;
  const past = transactionsQuery("a", "2026-07").queryKey;
  const other = transactionsQuery("b", "2027-01").queryKey;
  const row = { id: "1", title: "테스트", memo: "", category: "식비", date: "2027-01-01", amount: -1000 };
  client.setQueryData(current, []);
  client.setQueryData(past, []);
  client.setQueryData(other, [row]);
  await updateTransactions(client, "a", row, false);
  expect(client.getQueryData(current)).toEqual([row]);
  const moved = { ...row, date: "2026-07-31", amount: -2000 };
  await updateTransactions(client, "a", moved, false);
  expect(client.getQueryData(current)).toEqual([]);
  expect(client.getQueryData(past)).toEqual([moved]);
  await updateTransactions(client, "a", moved, true);
  expect(client.getQueryData(past)).toEqual([]);
  expect(client.getQueryData(other)).toEqual([row]);
  client.clear();
});

test("같은 정보를 중복 요청하지 않고 화면 복귀 시 다른 기기의 변경을 받는다", async () => {
  const original = globalThis.fetch;
  const client = createLedgerClient();
  const options = transactionsQuery("a", "2027-01");
  let requests = 0;
  globalThis.fetch = async () => Response.json({ owner: "a", rows: [{ id: String(++requests) }] });
  client.mount();
  const observer = new QueryObserver(client, options);
  const unsubscribe = observer.subscribe(() => {});
  try {
    await Promise.all([client.fetchQuery(options), client.fetchQuery(options)]);
    await client.fetchQuery(options);
    expect(requests).toBe(1);
    // 이전 재조회 기준(1분)을 넘긴 캐시도 새 화면에서 그대로 사용한다.
    client.setQueryData(options.queryKey, rows => rows, { updatedAt: Date.now() - 600_000 });
    const nextScreen = new QueryObserver(client, options);
    const leave = nextScreen.subscribe(() => {});
    expect(nextScreen.getCurrentResult().isFetching).toBe(false);
    await client.fetchQuery(options);
    leave();
    expect(requests).toBe(1);
    focusManager.setFocused(false);
    focusManager.setFocused(true);
    await expect.poll(() => client.getQueryData(options.queryKey)).toEqual([{ id: "2" }]);
  } finally {
    unsubscribe();
    client.unmount();
    client.clear();
    focusManager.setFocused(undefined);
    globalThis.fetch = original;
  }
});
