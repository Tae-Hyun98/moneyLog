import { expect, test } from "@playwright/test";

test("월 이동 후 보기 방식과 필터를 유지하고 거래 상세를 목록에서 바로 연다", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto("/transactions?month=2026-12&type=expense&category=식비");
  await button("달력").click();
  await button("이전 달").click();
  await expect(page.getByRole("button", { name: /^2026-11-01/ })).toBeVisible();
  await expect(button("달력")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("지출 · 식비")).toBeVisible();
  await button("다음 달").click();
  await button("2026-12-16 거래 있음").click();
  await expect(button("달력")).toHaveAttribute("aria-pressed", "true");
  await button("월 전체").click();
  await button("이전 달").click();
  await expect(page).toHaveURL(/month=2026-11/);
  await expect(button("월 전체")).toHaveAttribute("aria-pressed", "true");
  await button("다음 달").click();
  const lunch = page.getByRole("button", { name: /점심 식사/ });
  await expect(lunch).toBeVisible();
  const requests: string[] = [];
  page.on("request", request => {
    if (request.method() === "POST") requests.push(request.method());
  });
  const detail = page.getByRole("dialog", { name: "거래 상세 및 수정" });
  await lunch.click();
  await expect(detail).toContainText("-12,500원");
  await button("닫기").click();
  await lunch.click();
  await expect(detail).toContainText("-12,500원");
  expect(requests).toHaveLength(0);
  await button("거래 수정").click();
  await page.getByLabel("거래 금액").fill("13000");
  await button("수정 저장").click();
  await expect(lunch).toContainText("-13,000원");
  await lunch.click();
  await expect(detail).toContainText("-13,000원");
  await button("거래 삭제").click();
  await page.getByRole("dialog", { name: "거래를 삭제할까요?" }).getByRole("button", { name: "거래 삭제" }).click();
  await expect(lunch).toHaveCount(0);
  await expect(detail).toHaveCount(0);
});

test("빠른 기록을 열 때 서버 응답 없이 바로 금액을 입력한다", async ({ page }) => {
  await page.goto("/transactions?view=month");
  const open = page.getByRole("button", { name: "거래 기록", exact: true });
  await expect(open).toBeVisible();
  let calls = 0;
  await page.route("**/*", route => {
    if (route.request().method() === "POST" || route.request().url().includes("/api/ledger")) {
      calls++;
      return route.abort();
    }
    return route.continue();
  });
  const dialog = page.getByRole("dialog", { name: "빠른 기록" });
  for (let i = 0; i < 2; i++) {
    await open.click();
    await expect(dialog.locator('[data-skeleton="new"]')).toHaveCount(0);
    await dialog.getByRole("button", { name: "5", exact: true }).click();
    await expect(dialog.getByLabel("거래 금액")).toHaveValue("5");
    await dialog.getByRole("button", { name: "닫기" }).click();
  }
  expect(calls).toBe(0);
});
