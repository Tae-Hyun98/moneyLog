import { expect, test } from "@playwright/test";

test("첫 예산부터 지출 저장, 고정비 결제와 되돌리기까지 잔액을 유지한다", async ({ page, baseURL }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const wallet = page.getByRole("button", { name: /오늘 더 쓸 수 있는 돈.*원.*계산 방법/ });
  const scheduled = page.getByRole("link", { name: /월 고정지출.*(통신비|모두 결제)/ });
  const living = page.getByRole("link", { name: /이번 달 생활비/ });
  const food = page.getByRole("listitem").filter({ hasText: "식비" });
  const paid = page.getByRole("listitem").filter({ hasText: "통신비" });

  await page.clock.setFixedTime(new Date("2026-12-28T12:00:00+09:00"));
  await page.addInitScript(origin => {
    const key = "moneylog:transactions:v1";
    if (location.origin !== origin || localStorage.getItem(key) !== null) return;
    localStorage.setItem(key, JSON.stringify({
      showSamples: false,
      rows: [{ id: "abcd", date: "2026-12-27", title: "전날 지출", category: "기타", memo: "", amount: -988000 }],
    }));
  }, baseURL);

  await test.step("월 예산과 통신비를 설정한다", async () => {
    await page.goto("/");
    await button("150만원").click();
    await button("다음").click();
    await button("통신비").click();
    await page.getByLabel("결제 금액 (원)").fill("40000");
    await button("목록에 추가").click();
    await button("다음").click();
    await button("저장하고 시작하기").click();
    await expect(wallet).toContainText("118,000원");
  });

  await test.step("식비 미리보기와 저장 결과가 일치한다", async () => {
    await button("지출 기록하기").click();
    const dialog = page.getByRole("dialog", { name: "빠른 기록" });
    await dialog.getByRole("button", { name: "식비" }).click();
    for (const digit of ["1", "2", "00", "0"]) await button(digit).click();
    await expect(dialog).toContainText("기록하면 오늘 106,000원 남아요");
    await dialog.getByRole("button", { name: "지출 기록하기" }).click();
    await expect(wallet).toContainText("106,000원");
    await page.reload();
    await expect(food).toHaveCount(1);
    await expect(food).toContainText("-12,000원");
    await expect(wallet).toContainText("106,000원");
    await expect(living).toContainText("460,000원");
    await expect(scheduled).toContainText("40,000원");
  });

  await test.step("예정액을 실제 지출로 바꿔도 두 번 차감하지 않는다", async () => {
    await scheduled.click();
    await button("결제 완료").click();
    await button("지출 등록").click();
    await expect(page.getByText("결제 완료 1건")).toBeVisible();
    await page.goto("/");
    await expect(wallet).toContainText("106,000원");
    await expect(living).toContainText("460,000원");
    await expect(scheduled).toHaveText(/모두 결제했어요\s*0원/);
    await expect(paid).toHaveCount(1);
    await expect(paid).toContainText("-40,000원");
  });

  await test.step("되돌리면 통신비 거래만 사라지고 예정액이 복구된다", async () => {
    await scheduled.click();
    await page.getByText("결제 완료 1건").click();
    await button("되돌리기").click();
    await button("지출 삭제 및 되돌리기").click();
    await expect(button("결제 완료")).toBeVisible();
    await page.goto("/");
    await expect(wallet).toContainText("106,000원");
    await expect(living).toContainText("460,000원");
    await expect(scheduled).toContainText("40,000원");
    await expect(paid).toHaveCount(0);
    await expect(food).toHaveCount(1);
  });
});
