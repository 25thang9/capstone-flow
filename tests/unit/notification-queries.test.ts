import { beforeEach, describe, expect, it, vi } from "vitest";

import { getMyNotifications, getMyUnreadNotificationCount } from "@/features/notifications/queries";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/dal", () => ({ requireRole: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: { notification: { findMany: vi.fn(), count: vi.fn() } },
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireRole).mockResolvedValue({ id: "student-1", role: "STUDENT" } as never);
  vi.mocked(prisma.notification.findMany).mockResolvedValue([] as never);
  vi.mocked(prisma.notification.count).mockResolvedValue(3);
});

describe("notification queries", () => {
  it("only lists the current student's most recent notifications and unread count", async () => {
    const result = await getMyNotifications();

    expect(requireRole).toHaveBeenCalledWith("STUDENT", "LECTURER");
    expect(prisma.notification.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { userId: "student-1" },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 50,
    }));
    expect(prisma.notification.count).toHaveBeenCalledWith({
      where: { userId: "student-1", readAt: null },
    });
    expect(result).toEqual({ notifications: [], unreadCount: 3, role: "STUDENT" });
  });

  it("scopes the header unread badge to the current student", async () => {
    await expect(getMyUnreadNotificationCount()).resolves.toBe(3);

    expect(requireRole).toHaveBeenCalledWith("STUDENT", "LECTURER");
    expect(prisma.notification.count).toHaveBeenCalledWith({
      where: { userId: "student-1", readAt: null },
    });
  });
});
