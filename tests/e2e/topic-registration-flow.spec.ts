import { expect, test } from "@playwright/test";

import { DEMO_ACCOUNTS, signIn, signOut } from "./helpers/auth";
import { cleanupRunArtifacts } from "./helpers/db";

const runTag = `[E2E-${Date.now()}]`;

test.describe("Luồng giảng viên, sinh viên và thông báo", () => {
  test.afterAll(async () => {
    await cleanupRunArtifacts(runTag);
  });

  test("Giảng viên tạo đề tài, sinh viên đăng ký/rút/đăng ký lại, giảng viên duyệt và xuất CSV", async ({
    page,
  }) => {
    const mainTopicTitle = `${runTag} Hệ đo quang phổ tự động`;
    const tempTopicTitle = `${runTag} Đề tài phụ đóng mở xóa`;
    const lecturerReply = `Đồng ý hướng dẫn ${runTag}`;

    // 1. Giảng viên tạo đề tài mới
    await signIn(page, DEMO_ACCOUNTS.lecturer);
    await page.goto("/lecturer");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await page.goto("/lecturer/topics/new");
    await page.getByLabel("Tên đề tài").fill(mainTopicTitle);
    await page
      .getByLabel("Mô tả")
      .fill("Mô tả chi tiết bài toán đo quang phổ tự động dành cho kiểm thử luồng E2E hệ thống.");
    await page.getByLabel("Mục tiêu").fill("Hoàn thiện phần mềm đọc phổ.\nKiểm thử sai số.");
    await page.getByLabel("Yêu cầu đối với sinh viên").fill("Biết Python cơ bản.");
    await page.getByLabel("Bộ môn").selectOption({ label: "Vật lý Điện tử" });
    await page.getByLabel("Số sinh viên tối đa").fill("2");
    await page.getByRole("button", { name: "Đăng đề tài" }).click();

    await expect(page).toHaveURL(/\/lecturer\/topics$/);
    await expect(page.getByText(mainTopicTitle)).toBeVisible();

    // Tạo thêm đề tài phụ để kiểm tra Đóng / Mở lại / Xóa
    await page.goto("/lecturer/topics/new");
    await page.getByLabel("Tên đề tài").fill(tempTopicTitle);
    await page
      .getByLabel("Mô tả")
      .fill("Đề tài phụ kiểm thử thao tác đóng mở và xóa đề tài chưa có sinh viên nhận.");
    await page.getByLabel("Bộ môn").selectOption({ label: "Vật lý Điện tử" });
    await page.getByRole("button", { name: "Đăng đề tài" }).click();

    await expect(page).toHaveURL(/\/lecturer\/topics$/);
    const tempRow = page.locator("tr", { hasText: tempTopicTitle });
    await expect(tempRow).toBeVisible();

    await tempRow.getByRole("button", { name: "Đóng" }).click();
    await expect(tempRow.getByRole("button", { name: "Mở lại" })).toBeVisible();
    await tempRow.getByRole("button", { name: "Mở lại" }).click();
    await expect(tempRow.getByRole("button", { name: "Đóng" })).toBeVisible();

    await tempRow.getByRole("button", { name: "Xóa" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Xóa đề tài" }).click();
    await expect(page.locator("tr", { hasText: tempTopicTitle })).toHaveCount(0);

    await signOut(page);

    // 2. Sinh viên tìm đề tài, kiểm tra MSSV tự điền, đăng ký -> rút -> đăng ký lại
    await signIn(page, DEMO_ACCOUNTS.student);
    await page.goto(`/topics?q=${encodeURIComponent(runTag)}`);
    await page.getByRole("link", { name: mainTopicTitle }).click();
    await expect(page).toHaveURL(/\/topics\/[^/]+$/);
    const topicUrl = page.url();

    const mssvInput = page.getByLabel("Mã số sinh viên");
    await expect(mssvInput).toHaveValue("22000001");
    await expect(mssvInput).toHaveAttribute("readonly", "");

    await page.getByLabel("Lớp").fill("22VLTH");
    await page.getByLabel("Số điện thoại").fill("0912345678");
    await page.getByLabel("Lời nhắn cho giảng viên").fill(`Em xin đăng ký ${runTag}`);
    await page.getByRole("button", { name: "Gửi đăng ký" }).click();

    await expect(page.getByRole("heading", { name: "Bạn đã đăng ký đề tài này" })).toBeVisible();

    await page.goto("/my-registrations");
    const myRegItem = page.locator("li", { hasText: mainTopicTitle });
    await expect(myRegItem).toBeVisible();
    await expect(myRegItem.getByText("Chờ phản hồi")).toBeVisible();

    await myRegItem.getByRole("button", { name: "Rút đăng ký" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Rút đăng ký" }).click();
    await expect(page.locator("li", { hasText: mainTopicTitle })).toHaveCount(0);

    // Đăng ký lại để giảng viên phản hồi
    await page.goto(topicUrl);
    await page.getByLabel("Lớp").fill("22VLTH");
    await page.getByLabel("Số điện thoại").fill("0912345678");
    await page.getByLabel("Lời nhắn cho giảng viên").fill(`Em xin đăng ký lại ${runTag}`);
    await page.getByRole("button", { name: "Gửi đăng ký" }).click();
    await expect(page.getByRole("heading", { name: "Bạn đã đăng ký đề tài này" })).toBeVisible();

    await signOut(page);

    // 3. Giảng viên kiểm tra thông báo, duyệt đơn và xuất CSV
    await signIn(page, DEMO_ACCOUNTS.lecturer);
    await page.goto("/notifications");
    await expect(page.getByText(mainTopicTitle).first()).toBeVisible();

    await page.goto(`/lecturer/registrations?q=${encodeURIComponent("22000001")}`);
    const regCard = page.locator("main li", { hasText: mainTopicTitle }).first();
    await expect(regCard).toBeVisible();
    await regCard.getByRole("button", { name: "Phản hồi" }).click();

    const dialog = page.getByRole("dialog");
    await dialog.getByLabel(/Nhận sinh viên/).check();
    await dialog.getByLabel("Lời nhắn cho sinh viên").fill(lecturerReply);
    await dialog.getByRole("button", { name: "Gửi phản hồi" }).click();

    await expect(dialog).toBeHidden();
    await expect(regCard.getByText("Đã nhận", { exact: true })).toBeVisible();

    const csvHref = await page.getByRole("link", { name: "Xuất CSV" }).getAttribute("href");
    expect(csvHref).toBeTruthy();
    const csvResponse = await page.request.get(csvHref!);
    expect(csvResponse.status()).toBe(200);
    expect(csvResponse.headers()["content-type"]).toContain("text/csv");
    const csvBody = await csvResponse.text();
    expect(csvBody).toContain("22000001");

    await signOut(page);

    // 4. Sinh viên kiểm tra thông báo duyệt đơn và phản hồi trên /my-registrations
    await signIn(page, DEMO_ACCOUNTS.student);
    await page.goto("/notifications");
    await expect(page.getByText(mainTopicTitle).first()).toBeVisible();

    await page.goto("/my-registrations");
    const approvedItem = page.locator("li", { hasText: mainTopicTitle });
    await expect(approvedItem.getByText("Đã nhận", { exact: true })).toBeVisible();
    await expect(approvedItem.getByText(lecturerReply)).toBeVisible();

    await signOut(page);
  });
});
