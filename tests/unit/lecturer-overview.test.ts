import { beforeEach, describe, expect, it, vi } from "vitest";

import { countMyPendingRegistrations } from "@/features/lecturer/registrations/queries";
import { getLecturerOverview } from "@/features/lecturer/stats/queries";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/dal", () => ({ requireRole: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    topic: { findMany: vi.fn() },
    registration: { findMany: vi.fn(), count: vi.fn() },
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireRole).mockResolvedValue({ id: "lecturer-A", name: "Thầy A", role: "LECTURER" } as never);
  vi.mocked(prisma.topic.findMany).mockResolvedValue([
    { id: "t1", title: "Robotics", status: "OPEN", registrations: [{ status: "PENDING" }, { status: "ACCEPTED" }] },
    { id: "t2", title: "ESP32", status: "CLOSED", registrations: [{ status: "REJECTED" }] },
    { id: "t3", title: "Đề tài chưa đăng ký", status: "OPEN", registrations: [] },
  ] as never);
  vi.mocked(prisma.registration.findMany).mockResolvedValue([
    { id: "r1", status: "PENDING", createdAt: new Date("2026-11-25"), student: { name: "Sinh viên A" }, topic: { title: "Robotics" } },
  ] as never);
  vi.mocked(prisma.registration.count).mockResolvedValue(1);
});

describe("PR6: số liệu tổng quan giảng viên", () => {
  it("chỉ truy vấn đề tài và đăng ký thuộc giảng viên đăng nhập", async () => {
    await getLecturerOverview();
    expect(requireRole).toHaveBeenCalledWith("LECTURER");
    expect(prisma.topic.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { lecturerId: "lecturer-A" },
    }));
    expect(prisma.registration.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { topic: { lecturerId: "lecturer-A" } },
      take: 5,
    }));
  });

  it("tính đúng 4 ô chỉ số và loại đề tài không có đăng ký khỏi biểu đồ", async () => {
    const { totals, chart, recent } = await getLecturerOverview();
    expect(totals).toEqual({ topics: 3, openTopics: 2, pending: 1, accepted: 1, registrations: 3 });
    expect(chart).toHaveLength(2);
    expect(chart[0]).toMatchObject({ id: "t1", accepted: 1, pending: 1, rejected: 0 });
    expect(recent).toHaveLength(1);
  });

  it("huy hiệu số chờ chỉ đếm đăng ký thuộc giảng viên đăng nhập", async () => {
    await expect(countMyPendingRegistrations()).resolves.toBe(1);
    expect(prisma.registration.count).toHaveBeenCalledWith({
      where: { status: "PENDING", topic: { lecturerId: "lecturer-A" } },
    });
  });

  it("không bịa dữ liệu khi giảng viên chưa có đề tài", async () => {
    vi.mocked(prisma.topic.findMany).mockResolvedValue([] as never);
    vi.mocked(prisma.registration.findMany).mockResolvedValue([] as never);
    const { totals, chart, recent } = await getLecturerOverview();
    expect(totals).toEqual({ topics: 0, openTopics: 0, pending: 0, accepted: 0, registrations: 0 });
    expect(chart).toEqual([]);
    expect(recent).toEqual([]);
  });

  it("biểu đồ chỉ lấy tối đa sáu đề tài có nhiều đăng ký nhất", async () => {
    const rows = Array.from({ length: 8 }, (_, i) => ({
      id: `t-${i}`,
      title: `Đề tài ${i}`,
      status: "OPEN",
      registrations: Array.from({ length: i + 1 }, () => ({ status: "PENDING" })),
    }));
    vi.mocked(prisma.topic.findMany).mockResolvedValue(rows as never);
    const { chart } = await getLecturerOverview();
    expect(chart).toHaveLength(6);
    expect(chart[0].id).toBe("t-7");
    expect(chart[5].id).toBe("t-2");
  });
});
