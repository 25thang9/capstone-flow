import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LecturerDashboardView } from "@/features/lecturer/components/lecturer-dashboard-view";
import type { LecturerOverview } from "@/features/lecturer/stats/queries";

vi.mock("@/features/lecturer/components/lecturer-registration-chart", () => ({
  LecturerRegistrationChart: ({ data }: { data: unknown[] }) => <div data-testid="topic-chart">{data.length}</div>,
}));

const overview: LecturerOverview = {
  totals: { topics: 3, openTopics: 2, pending: 1, accepted: 2, registrations: 4 },
  chart: [{ id: "t1", title: "ESP32", pending: 1, accepted: 2, rejected: 1 }],
  recent: [{
    id: "r1",
    status: "PENDING",
    createdAt: new Date("2026-11-25T08:00:00.000Z"),
    student: { name: "Nguyễn Văn A" },
    topic: { title: "Đề tài ESP32" },
  }],
};

describe("PR6: dashboard giảng viên có dữ liệu thật", () => {
  it("hiển thị bốn chỉ số đã tính và điều hướng phù hợp", () => {
    render(<LecturerDashboardView overview={overview} />);
    expect(screen.getByRole("heading", { name: "Tổng quan" })).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("2 đang nhận")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Chờ phản hồi" })).toHaveAttribute("href", "/lecturer/registrations?status=PENDING");
    expect(screen.getByRole("link", { name: "Đã nhận" })).toHaveAttribute("href", "/lecturer/registrations?status=ACCEPTED");
    expect(screen.getByRole("link", { name: "Thêm đề tài" })).toHaveAttribute("href", "/lecturer/topics/new");
  });

  it("hiển thị biểu đồ và năm đăng ký gần đây khi có dữ liệu", () => {
    render(<LecturerDashboardView overview={overview} />);
    expect(screen.getByTestId("topic-chart")).toHaveTextContent("1");
    expect(screen.getByText("Nguyễn Văn A")).toBeInTheDocument();
    expect(screen.getByText("Đề tài ESP32")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Xem tất cả" })).toHaveAttribute("href", "/lecturer/registrations");
  });

  it("hiển thị 0 và empty states khi không có dữ liệu", () => {
    const empty: LecturerOverview = {
      totals: { topics: 0, openTopics: 0, pending: 0, accepted: 0, registrations: 0 },
      chart: [],
      recent: [],
    };
    render(<LecturerDashboardView overview={empty} />);
    expect(screen.getAllByText("0")).toHaveLength(4);
    expect(screen.getByText("Chưa có lượt đăng ký nào")).toBeInTheDocument();
    expect(screen.getByText("Chưa có sinh viên nào đăng ký.")).toBeInTheDocument();
  });
});
