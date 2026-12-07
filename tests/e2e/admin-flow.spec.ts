import { expect, test } from "@playwright/test";

import { DEMO_ACCOUNTS, signIn, signOut } from "./helpers/auth";
import { cleanupRunArtifacts } from "./helpers/db";

const runTag = `E2E-${Date.now()}`;

test.describe("Quản trị viên", () => {
  test.afterAll(async () => {
    await cleanupRunArtifacts(runTag);
  });

  test("Quản trị viên xem tổng quan, tìm người dùng tiếng Việt không dấu và quản lý danh mục", async ({
    page,
  }) => {
    await signIn(page, DEMO_ACCOUNTS.admin);

    // 1. Tổng quan hệ thống
    await page.goto("/admin");
    await expect(page.getByRole("heading", { level: 1, name: "Tổng quan hệ thống" })).toBeVisible();

    // 2. Quản lý người dùng: tìm kiếm tiếng Việt không dấu & kiểm tra ràng buộc hạ quyền giảng viên đã có đề tài
    await page.goto("/admin/users");
    await page.locator("#user-q").fill("nguyen van an");
    await page.getByRole("button", { name: "Lọc" }).click();

    await expect(page).toHaveURL(/q=nguyen\+van\+an/);
    await expect(page.getByText("sv.an@example.com")).toBeVisible();

    await page.locator("#user-q").fill("gv.khoa@example.com");
    await page.getByRole("button", { name: "Lọc" }).click();

    const khoaRow = page.locator("tr", { hasText: "gv.khoa@example.com" });
    await expect(khoaRow).toBeVisible();
    await khoaRow.getByLabel("Vai trò của Trần Minh Khoa").selectOption("STUDENT");
    await khoaRow.getByRole("button", { name: "Lưu" }).click();
    await expect(khoaRow.getByRole("alert")).toBeVisible();

    // 3. Quản lý danh mục: thêm, đổi tên và xoá bộ môn + thẻ
    await page.goto("/admin/catalog");
    const deptName = `Bộ môn ${runTag}`;
    const deptRenamed = `Bộ môn ${runTag} Mới`;
    const tagName = `Tag ${runTag}`;

    const deptSection = page.locator("section", { has: page.locator("#department-heading") });
    const tagSection = page.locator("section", { has: page.locator("#tag-heading") });

    await page.locator("#department-name").fill(deptName);
    await deptSection.getByRole("button", { name: "Thêm" }).click();
    await expect(deptSection.getByText(deptName, { exact: true })).toBeVisible();

    await page.getByRole("button", { name: `Đổi tên ${deptName}` }).click();
    const renameDialog = page.getByRole("dialog");
    await renameDialog.getByLabel("Tên mới").fill(deptRenamed);
    await renameDialog.getByRole("button", { name: "Lưu" }).click();
    await expect(renameDialog).toBeHidden();
    await expect(deptSection.getByText(deptRenamed, { exact: true })).toBeVisible();

    await page.getByRole("button", { name: `Xoá ${deptRenamed}` }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Xoá" }).click();
    await expect(deptSection.getByText(deptRenamed, { exact: true })).toHaveCount(0);

    await page.locator("#tag-name").fill(tagName);
    await tagSection.getByRole("button", { name: "Thêm" }).click();
    await expect(tagSection.getByText(tagName, { exact: true })).toBeVisible();

    await page.getByRole("button", { name: `Xoá ${tagName}` }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Xoá" }).click();
    await expect(tagSection.getByText(tagName, { exact: true })).toHaveCount(0);

    await signOut(page);
  });
});
