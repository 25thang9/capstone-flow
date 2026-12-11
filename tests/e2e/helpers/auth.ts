
import { expect, type Page } from "@playwright/test";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

type DemoAccount = {
  email: string;
  password: string;
};

const demoPassword =
  process.env.E2E_PASSWORD ??
  process.env.SEED_PASSWORD ??
  "";

export const DEMO_ACCOUNTS = {
  admin: {
    email: "admin@example.com",
    password: demoPassword,
  },
  lecturer: {
    email: "gv.khoa@example.com",
    password: demoPassword,
  },
  student: {
    email: "sv.an@example.com",
    password: demoPassword,
  },
} satisfies Record<string, DemoAccount>;

// Đăng nhập
export async function signIn(
  page: Page,
  account: DemoAccount,
): Promise<void> {
  if (!account.password) {
    throw new Error(
      "Thiếu E2E_PASSWORD hoặc SEED_PASSWORD trong file .env",
    );
  }

  await page.goto("/login");

  await page
    .locator('input[name="email"]')
    .fill(account.email);

  await page
    .locator('input[name="password"]')
    .fill(account.password);

  await page
    .getByRole("button", {
      name: "Đăng nhập",
      exact: true,
    })
    .click();

  await expect(
    page.getByRole("button", {
      name: /^Tài khoản:/,
    }).first(),
  ).toBeVisible({ timeout: 15000 });
}

// Đăng xuất
export async function signOut(
  page: Page,
): Promise<void> {
  const accountButton = page
    .getByRole("button", {
      name: /^Tài khoản:/,
    })
    .first();

  await expect(accountButton).toBeVisible();

  // Tránh toast che nút tài khoản
  await accountButton.focus();
  await accountButton.press("Enter");

  const logoutItem = page.getByRole("menuitem", {
    name: "Đăng xuất",
    exact: true,
  });

  await expect(logoutItem).toBeVisible();
  await logoutItem.press("Enter");

  await expect(
    page.getByRole("link", {
      name: "Đăng nhập",
      exact: true,
    }).first(),
  ).toBeVisible({ timeout: 15000 });
}
