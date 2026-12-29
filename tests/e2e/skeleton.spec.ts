import { expect, test } from "@playwright/test";

for (const [url, selector] of [
  ["/dashborad?setup=1", '[data-layout="setup"]'],
  ["/dashborad?month=2026-11", '[data-layout="summary"]'],
  ["/transactions?view=calendar&month=2026-11", '[data-skeleton="list"] .grid-cols-7'],
  ["/statistics", '[data-skeleton="statistics"] .lg\\:grid-cols-2'],
  ["/scheduled", '[data-skeleton="scheduled"] .surface'],
  ["/plan?section=salary", '[data-layout="salary"]'],
  ["/plan", '[data-layout="expenses"]'],
]) {
  test(url + " 화면 구조에 맞는 로딩을 표시한다", async ({ page, isMobile }) => {
    await page.goto(url, { waitUntil: "commit" });
    const target = page.locator(selector).first();
    await expect(target).toBeVisible();
    if (url.startsWith("/plan")) {
      await expect(page.locator('[data-skeleton="plan"] [data-layout]:visible')).toHaveCount(isMobile ? 1 : 2);
    }
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(target).toBeHidden();
  });
}
