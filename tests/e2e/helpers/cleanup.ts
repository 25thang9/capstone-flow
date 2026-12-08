import { existsSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../../../src/generated/prisma/client";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

function getDatabaseUrl(): string {
  const candidate = process.env.E2E_DATABASE_URL?.trim();
  if (candidate && !candidate.includes("USER:PASSWORD") && !candidate.includes("REPLACE_")) {
    return candidate;
  }
  const fallback = process.env.DATABASE_URL;
  if (!fallback) {
    throw new Error("Thiếu DATABASE_URL hoặc E2E_DATABASE_URL để chạy E2E.");
  }
  return fallback;
}

async function main() {
  const runTag = process.argv[2];
  if (!runTag) {
    throw new Error("Thiếu runTag khi dọn dữ liệu E2E.");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: getDatabaseUrl() }),
  });

  try {
    await prisma.notification.deleteMany({
      where: {
        OR: [{ message: { contains: runTag } }, { title: { contains: runTag } }],
      },
    });
    await prisma.topic.deleteMany({
      where: { title: { contains: runTag } },
    });
    await prisma.department.deleteMany({
      where: { name: { contains: runTag } },
    });
    await prisma.tag.deleteMany({
      where: { name: { contains: runTag } },
    });
    await prisma.user.deleteMany({
      where: { email: { contains: runTag } },
    });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
