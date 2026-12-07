import { expect, test } from "@playwright/test";

import { DEMO_ACCOUNTS, signIn, signOut } from "./helpers/auth";

test.describe("Khách, điều hướng và phân quyền", () => {
  test("Khách tìm kiếm, lọc đề tài và xem chi tiết đề tài", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /Tra cứu & đăng ký đề tài đồ án chuyên ngành/ }),
    ).toBeVisible();

    await page.locator("#home-search").fill("ESP32");
    await page.getByRole("button", { name: "Tìm đề tài" }).click();

    await expect(page).toHaveURL(/\/topics\?q=ESP32/);
    await expect(page.getByRole("heading", { level: 1, name: "Kho đề tài" })).toBeVisible();
    await expect(page.locator("main a[href^='/topics/']").filter({ hasText: /ESP32/ }).first()).toBeVisible();

    await page.getByRole("link", { name: "Xoá lọc" }).click();
    await expect(page).toHaveURL(/\/topics$/);

    await page.locator("#filter-status").selectOption("CLOSED");
    await page.getByRole("button", { name: "Lọc" }).click();
    await expect(page).toHaveURL(/status=CLOSED/);

    await page.getByRole("link", { name: "Xoá lọc" }).click();
    await expect(page).toHaveURL(/\/topics$/);

    const firstTopicLink = page.locator("main a[href^='/topics/']").first();
    await firstTopicLink.click();

    await expect(page).toHaveURL(/\/topics\/[^/]+$/);
    await expect(page.getByRole("link", { name: "Đăng nhập để đăng ký" })).toHaveAttribute(
      "href",
      /\/login\?next=%2Ftopics%2F/,
    );
  });

  test("Trang giới thiệu và chặn truy cập chưa đăng nhập", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    for (const protectedPath of ["/my-registrations", "/lecturer", "/admin"]) {
      await page.goto(protectedPath);
      await expect(page).toHaveURL(
        new RegExp(`/login\\?next=${encodeURIComponent(protectedPath).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`),
      );
    }
  });

  test("Phân quyền RBAC chuyển hướng đúng theo vai trò", async ({ page }) => {
    await signIn(page, DEMO_ACCOUNTS.student);

    await page.goto("/lecturer");
    await expect(page).toHaveURL(/\/topics$/);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/topics$/);

    await signOut(page);
  });
});
