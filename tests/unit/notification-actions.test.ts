import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/features/notifications/actions";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/dal", () => ({ requireRole: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: { notification: { updateMany: vi.fn() } },
}));

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireRole).mockResolvedValue({ id: "student-1", role: "STUDENT" } as never);
  vi.mocked(prisma.notification.updateMany).mockResolvedValue({ count: 1 });
});

describe("notification actions", () => {
  it("marks only an unread notification owned by the current student", async () => {
    const result = await markNotificationReadAction(
      { status: "idle" },
      form({ notificationId: "notification-1" }),
    );

    expect(requireRole).toHaveBeenCalledWith("STUDENT", "LECTURER");
    expect(prisma.notification.updateMany).toHaveBeenCalledWith({
      where: { id: "notification-1", userId: "student-1", readAt: null },
      data: { readAt: expect.any(Date) },
    });
    expect(revalidatePath).toHaveBeenCalledWith("/notifications");
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(result.status).toBe("success");
  });

  it("rejects malformed notification identifiers before updating", async () => {
    const result = await markNotificationReadAction(
      { status: "idle" },
      form({ notificationId: "" }),
    );

    expect(result.status).toBe("error");
    expect(prisma.notification.updateMany).not.toHaveBeenCalled();
  });

  it("reports a missing or already-read notification", async () => {
    vi.mocked(prisma.notification.updateMany).mockResolvedValue({ count: 0 });

    const result = await markNotificationReadAction(
      { status: "idle" },
      form({ notificationId: "notification-1" }),
    );

    expect(result).toMatchObject({
      status: "error",
      message: "Thông báo không tồn tại hoặc đã được đọc.",
    });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("marks all unread notifications belonging to the current student", async () => {
    const result = await markAllNotificationsReadAction(
      { status: "idle" },
      form({ intent: "mark-all-read" }),
    );

    expect(prisma.notification.updateMany).toHaveBeenCalledWith({
      where: { userId: "student-1", readAt: null },
      data: { readAt: expect.any(Date) },
    });
    expect(result.status).toBe("success");
  });

  it("validates the mark-all intent before updating", async () => {
    const result = await markAllNotificationsReadAction(
      { status: "idle" },
      form({ intent: "anything-else" }),
    );

    expect(result.status).toBe("error");
    expect(prisma.notification.updateMany).not.toHaveBeenCalled();
  });
});
