import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";

import { registerAction } from "@/features/registrations/actions";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/dal", () => ({ requireRole: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    topic: { findUnique: vi.fn() },
    $transaction: vi.fn(),
  },
}));

const createRegistration = vi.fn();
const createNotification = vi.fn();
const transaction = prisma.$transaction as unknown as Mock;
const tx = {
  registration: { create: createRegistration },
  notification: { create: createNotification },
};

function form() {
  const data = new FormData();
  data.set("studentCode", "12345678");
  data.set("className", "PHY10615");
  data.set("phone", "0912345678");
  data.set("message", "Em quan tâm đến đề tài.");
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireRole).mockResolvedValue({
    id: "student-1",
    name: "Nguyễn An",
    role: "STUDENT",
  } as never);
  vi.mocked(prisma.user.findUnique).mockResolvedValue({ mssv: "12345678" } as never);
  vi.mocked(prisma.topic.findUnique).mockResolvedValue({
    lecturerId: "lecturer-1",
    title: "Mô phỏng cảm biến quang học",
    status: "OPEN",
    maxStudents: 2,
    _count: { registrations: 0 },
    registrations: [],
  } as never);
  transaction.mockImplementation(async (work: (client: typeof tx) => Promise<unknown>) => work(tx));
  createRegistration.mockResolvedValue({});
  createNotification.mockResolvedValue({});
});

describe("registerAction notifications", () => {
  it("creates a lecturer notification with the registration in one transaction", async () => {
    const result = await registerAction("topic-1", { status: "idle" }, form());

    expect(result.status).toBe("success");
    expect(requireRole).toHaveBeenCalledWith("STUDENT");
    expect(transaction).toHaveBeenCalledOnce();
    expect(createRegistration).toHaveBeenCalledWith({
      data: {
        studentCode: "12345678",
        className: "PHY10615",
        phone: "0912345678",
        message: "Em quan tâm đến đề tài.",
        topicId: "topic-1",
        studentId: "student-1",
      },
    });
    expect(createNotification).toHaveBeenCalledWith({
      data: {
        userId: "lecturer-1",
        type: "REGISTRATION_SUBMITTED",
        title: "Có sinh viên mới đăng ký đề tài",
        message: "Nguyễn An đã gửi đăng ký đề tài “Mô phỏng cảm biến quang học”.",
      },
    });
  });

  it("does not notify the lecturer when the topic is unavailable", async () => {
    vi.mocked(prisma.topic.findUnique).mockResolvedValue(null);

    const result = await registerAction("topic-1", { status: "idle" }, form());

    expect(result.status).toBe("error");
    expect(transaction).not.toHaveBeenCalled();
    expect(createNotification).not.toHaveBeenCalled();
  });
});
