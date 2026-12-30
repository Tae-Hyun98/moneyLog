import { expect, test } from "@playwright/test";

test("첫 통계 조회에서 스켈레톤을 최소 0.4초 유지한다", async ({ page }) => {
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (document.querySelector('[data-skeleton="statistics"]')) {
        if (!performance.getEntriesByName("stats-start").length) performance.mark("stats-start");
      } else if (document.querySelector(".month-toolbar button") && performance.getEntriesByName("stats-start").length) {
        performance.measure("stats-loading", "stats-start");
        observer.disconnect();
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  await page.goto("/statistics");
  await expect(page.getByRole("group", { name: "월별 조회" })).toBeVisible();
  await page.waitForFunction(() => performance.getEntriesByName("stats-loading").length > 0);
  const elapsed = await page.evaluate(() => performance.getEntriesByName("stats-loading")[0].duration);
  expect(elapsed).toBeGreaterThanOrEqual(400);
});

test("이미 읽은 거래는 메뉴를 다시 열어도 조회나 스켈레톤을 반복하지 않는다", async ({ page }) => {
  await page.goto("/dashborad");
  const toolbar = page.getByRole("group", { name: "월별 조회" });
  await expect(toolbar).toBeVisible();
  const menu = page.getByRole("navigation", { name: "주 메뉴" });
  const go = async (name: string, path: string) => {
    await menu.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(path + "$"));
    await expect(toolbar).toBeVisible({ timeout: 1500 });
  };
  await go("내역", "/transactions");
  await go("통계", "/statistics");
  const requests: string[] = [];
  page.on("request", req => {
    if (req.url().includes("/api/ledger") || req.headers().rsc === "1") requests.push(req.url());
  });
  await page.evaluate(() => {
    new MutationObserver(() => {
      if (document.querySelector("[data-skeleton]")) performance.mark("repeated-skeleton");
    }).observe(document.body, { subtree: true, childList: true });
  });
  await go("내역", "/transactions");
  await go("통계", "/statistics");
  expect(await page.evaluate(() => performance.getEntriesByName("repeated-skeleton").length)).toBe(0);
  expect(requests).toEqual([]);
});

for (const path of ["/dashborad", "/transactions", "/statistics"]) {
  test(path + " 연속 월 이동 중 상단을 유지하고 저장된 거래를 바로 표시한다", async ({ page }) => {
    await page.goto(path);
    const toolbar = page.getByRole("group", { name: "월별 조회" });
    await expect(toolbar).toContainText("2026년 12월");
    const previous = toolbar.getByRole("button", { name: "이전 달" });
    const next = toolbar.getByRole("button", { name: "다음 달" });
    // 링크 미리 가져오기를 포함해 서버 응답이 없어도 월 이동이 가능해야 한다.
    await page.route("**/*", route => route.abort());
    await previous.click({ clickCount: 3 });
    await expect(toolbar).toContainText("2026년 9월");
    await expect(page).toHaveURL(/month=2026-09/);
    await expect(page.locator(".month-toolbar[role=status]")).toHaveCount(0);
    await next.click({ clickCount: 3 });
    await expect(next).toBeDisabled();
    await expect(toolbar).toContainText("2026년 12월");
  });
}

test("소비 통계에서 뒤로 가면 선택한 월과 통계를 함께 복원한다", async ({ page, isMobile }) => {
  await page.goto("/statistics");
  const heading = (month: number) => page.getByRole("heading", { name: new RegExp(`^${month}월 지출`) });
  await expect(heading(12)).toBeVisible();
  const trend = page.getByRole("button", { name: "최근 6개월" });
  if (isMobile) await trend.click();
  await page.getByRole("button", { name: "이전 달" }).click();
  await expect(heading(11)).toBeVisible();
  if (isMobile) await expect(trend).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(heading(12)).toBeVisible();
});

test("설정에서 예산과 고정지출 메뉴를 바로 사용할 수 있다", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "화면 모드" })).toBeVisible();
  await expect(page.locator("[data-skeleton]")).toHaveCount(0);
  const budget = page.getByRole("button", { name: /^월 예산/ });
  await expect(budget).toBeEnabled();
  const amount = page.getByLabel("예산 금액 (원)");
  await expect(amount).toHaveCount(0);
  await budget.click();
  await expect(amount).toBeVisible();
  await page.getByRole("button", { name: "예산 설정 닫기" }).click();
  await expect(amount).toHaveCount(0);
  await page.getByRole("link", { name: /^월 고정지출/ }).click();
  await expect(page).toHaveURL(/\/scheduled$/);
});
