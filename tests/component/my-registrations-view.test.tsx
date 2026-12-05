import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { MyRegistration } from "@/features/registrations/queries";
import { MyRegistrationsView } from "@/features/registrations/components/my-registrations-view";

vi.mock("@/features/registrations/actions", () => ({
  withdrawRegistrationAction: vi.fn(),
}));

const pendingRegistration: MyRegistration = {
  id: "registration-1",
  status: "PENDING",
  message: "Em quan tâm đến đề tài này.",
  lecturerNote: null,
  respondedAt: null,
  createdAt: new Date("2026-12-01T04:00:00.000Z"),
  topic: {
    id: "topic-1",
    title: "Mô phỏng cảm biến quang học",
    lecturer: { name: "Nguyễn Minh Khoa" },
  },
};

describe("MyRegistrationsView", () => {
  it("shows a clear empty state and link to browse topics", () => {
    render(<MyRegistrationsView registrations={[]} />);

    expect(screen.getByText("Bạn chưa đăng ký đề tài nào")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Xem kho đề tài" })).toHaveAttribute("href", "/topics");
    const stats = within(screen.getByRole("region", { name: "Thống kê đăng ký" }));
    expect(stats.getByText("Tổng đăng ký")).toBeInTheDocument();
    expect(stats.getByText("Chờ phản hồi")).toBeInTheDocument();
    expect(stats.getByText("Đã duyệt")).toBeInTheDocument();
    expect(stats.getAllByText("0")).toHaveLength(3);
  });

  it("shows the registration, student message, status, and withdraw action", () => {
    render(<MyRegistrationsView registrations={[pendingRegistration]} />);

    expect(screen.getByRole("link", { name: pendingRegistration.topic.title })).toHaveAttribute(
      "href",
      "/topics/topic-1",
    );
    expect(screen.getByText(/Nguyễn Minh Khoa/)).toBeInTheDocument();
    expect(screen.getByText("Em quan tâm đến đề tài này.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Rút đăng ký" })).toHaveClass("text-link");
    const stats = within(screen.getByRole("region", { name: "Thống kê đăng ký" }));
    expect(stats.getByText("Tổng đăng ký").parentElement).toHaveTextContent("1");
    expect(stats.getByText("Chờ phản hồi").parentElement).toHaveTextContent("1");
    expect(stats.getByText("Đã duyệt").parentElement).toHaveTextContent("0");
    expect(screen.getByText("Chờ phản hồi", { selector: "span" })).toBeInTheDocument();
  });

  it("counts accepted registrations as approved and excludes rejected from approved", () => {
    render(
      <MyRegistrationsView
        registrations={[
          pendingRegistration,
          {
            ...pendingRegistration,
            id: "registration-2",
            status: "ACCEPTED",
          },
          {
            ...pendingRegistration,
            id: "registration-3",
            status: "REJECTED",
          },
        ]}
      />,
    );

    const stats = within(screen.getByRole("region", { name: "Thống kê đăng ký" }));
    expect(stats.getByText("Tổng đăng ký").parentElement).toHaveTextContent("3");
    expect(stats.getByText("Chờ phản hồi").parentElement).toHaveTextContent("1");
    expect(stats.getByText("Đã duyệt").parentElement).toHaveTextContent("1");
  });

  it("shows lecturer feedback and does not offer withdrawal after a response", () => {
    render(
      <MyRegistrationsView
        registrations={[
          {
            ...pendingRegistration,
            status: "ACCEPTED",
            lecturerNote: "Mời em trao đổi thêm về đề tài.",
            respondedAt: new Date("2026-12-02T04:00:00.000Z"),
          },
        ]}
      />,
    );

    expect(screen.getByText("Đã nhận")).toBeInTheDocument();
    expect(screen.getByText("Phản hồi của giảng viên · 02/12/2026")).toBeInTheDocument();
    expect(screen.getByText("Mời em trao đổi thêm về đề tài.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Rút đăng ký" })).not.toBeInTheDocument();
  });
});
