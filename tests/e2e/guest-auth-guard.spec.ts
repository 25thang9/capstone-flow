import { expect, test } from "@playwright/test";

test("Khách chưa đăng nhập được chuyển tới trang đăng nhập khi vào Đăng ký của tôi", async ({ page }) => {
  await page.goto("/my-registrations");

  await expect(page).toHaveURL(/\/login(?:\?|$)/);
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
});
