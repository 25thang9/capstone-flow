
import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

function resolveE2EDatabaseUrl(): string | undefined {
  const candidate = process.env.E2E_DATABASE_URL?.trim();

  if (
    candidate &&
    !candidate.includes("USER:PASSWORD") &&
    !candidate.includes("REPLACE_")
  ) {
    return candidate;
  }

  return process.env.DATABASE_URL;
}

const databaseUrl = resolveE2EDatabaseUrl();

if (databaseUrl) {
  process.env.DATABASE_URL = databaseUrl;
}

const baseURL =
  process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3000";

const noProxyEntries = ["localhost", "127.0.0.1"];

for (const key of ["NO_PROXY", "no_proxy"] as const) {
  const existing = process.env[key]?.trim();

  process.env[key] = existing
    ? `${existing},${noProxyEntries.join(",")}`
    : noProxyEntries.join(",");
}

export default defineConfig({
  testDir: "./tests/e2e",

  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,

  // Tăng thời gian chạy mỗi bài E2E từ 45 lên 180 giây
  timeout: 180_000,

  expect: {
    timeout: 10_000,
  },

  reporter: [
    ["list"],
    ["html", { open: "never" }],
  ],

  use: {
    baseURL,
    trace: "on-first-retry",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  webServer: {
    command: existsSync(".next/BUILD_ID")
      ? "npm run start"
      : "npm run dev",

    port: 3000,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,

    env: {
      ...process.env,
      ...(databaseUrl ? { DATABASE_URL: databaseUrl } : {}),
      BETTER_AUTH_URL: baseURL,
    },
  },
});
