import { beforeEach, describe, expect, it, vi } from "vitest";

import { listMyRegistrations } from "@/features/registrations/queries";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/dal", () => ({ requireRole: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: { registration: { findMany: vi.fn() } },
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireRole).mockResolvedValue({ id: "student-1", role: "STUDENT" } as never);
  vi.mocked(prisma.registration.findMany).mockResolvedValue([]);
});

describe("listMyRegistrations", () => {
  it("requires a student and scopes the query to their user id", async () => {
    await listMyRegistrations();

    expect(requireRole).toHaveBeenCalledWith("STUDENT");
    expect(prisma.registration.findMany).toHaveBeenCalledWith({
      where: { studentId: "student-1" },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        id: true,
        status: true,
        message: true,
        lecturerNote: true,
        respondedAt: true,
        createdAt: true,
        topic: {
          select: {
            id: true,
            title: true,
            lecturer: { select: { name: true } },
          },
        },
      },
    });
  });
});
