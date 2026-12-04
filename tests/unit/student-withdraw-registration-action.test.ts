import { beforeEach, describe, expect, it, vi } from "vitest";

import { withdrawRegistrationAction } from "@/features/registrations/actions";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/dal", () => ({ requireRole: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: { registration: { deleteMany: vi.fn() } },
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireRole).mockResolvedValue({ id: "student-1", role: "STUDENT" } as never);
  vi.mocked(prisma.registration.deleteMany).mockResolvedValue({ count: 1 });
});

describe("withdrawRegistrationAction", () => {
  it("xóa đơn đang chờ chỉ khi thuộc sinh viên hiện tại và đúng đề tài", async () => {
    const result = await withdrawRegistrationAction("registration-1", "topic-1");

    expect(requireRole).toHaveBeenCalledWith("STUDENT");
    expect(prisma.registration.deleteMany).toHaveBeenCalledWith({
      where: {
        id: "registration-1",
        topicId: "topic-1",
        studentId: "student-1",
        status: "PENDING",
      },
    });
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(result).toEqual({ status: "success", message: "Đã rút đơn đăng ký." });
  });

  it("báo lỗi nếu đơn đã được xử lý hoặc không tồn tại", async () => {
    vi.mocked(prisma.registration.deleteMany).mockResolvedValue({ count: 0 });

    const result = await withdrawRegistrationAction("registration-1", "topic-1");

    expect(result.status).toBe("error");
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("từ chối mã đăng ký không hợp lệ trước khi truy vấn database", async () => {
    const result = await withdrawRegistrationAction("", "topic-1");

    expect(result.status).toBe("error");
    expect(prisma.registration.deleteMany).not.toHaveBeenCalled();
  });
});
