import { expect, test } from "@playwright/test";

test("Khách tìm đề tài từ trang chủ và giữ từ khóa trên URL", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Tra cứu.*đăng ký đề tài đồ án chuyên ngành/i })).toBeVisible();

  await page.getByRole("searchbox", { name: "Tìm đề tài theo từ khoá" }).fill("ESP32");
  await page.getByRole("button", { name: "Tìm đề tài" }).click();

  await expect(page).toHaveURL(/\/topics\?q=ESP32/);
  await expect(page.getByRole("heading", { name: "Kho đề tài" })).toBeVisible();
});
