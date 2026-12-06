import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { UserNotification } from "@/features/notifications/queries";
import { NotificationsView } from "@/features/notifications/components/notifications-view";

vi.mock("@/features/notifications/actions", () => ({
  markAllNotificationsReadAction: vi.fn(),
  markNotificationReadAction: vi.fn(),
}));

const notification: UserNotification = {
  id: "notification-1",
  type: "REGISTRATION_ACCEPTED",
  title: "Đăng ký đã được duyệt",
  message: "Giảng viên đã duyệt đăng ký đề tài “Mô phỏng cảm biến quang học”.",
  readAt: null,
  createdAt: new Date("2026-12-05T04:00:00.000Z"),
};

describe("NotificationsView", () => {
  it("shows a clear empty state", () => {
    render(<NotificationsView notifications={[]} unreadCount={0} role="STUDENT" />);

    expect(screen.getByRole("heading", { name: "Thông báo" })).toBeInTheDocument();
    expect(screen.getByText("Bạn chưa có thông báo nào")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Xem đăng ký của tôi" })).toHaveAttribute(
      "href",
      "/my-registrations",
    );
    expect(screen.queryByRole("button", { name: "Đánh dấu tất cả đã đọc" })).not.toBeInTheDocument();
  });

  it("shows unread state, response details, and read controls", () => {
    render(<NotificationsView notifications={[notification]} unreadCount={1} role="STUDENT" />);

    expect(screen.getByText("Bạn có 1 thông báo chưa đọc.")).toBeInTheDocument();
    expect(screen.getByText(notification.title)).toBeInTheDocument();
    expect(screen.getByText(notification.message)).toBeInTheDocument();
    expect(screen.getByText("Chưa đọc")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Xem đăng ký" })).toHaveAttribute(
      "href",
      "/my-registrations",
    );
    expect(
      screen.getByRole("button", { name: `Đánh dấu đã đọc: ${notification.title}` }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Đánh dấu tất cả đã đọc" })).toBeInTheDocument();
  });

  it("does not offer read actions for an already-read notification", () => {
    render(
      <NotificationsView
        notifications={[{ ...notification, readAt: new Date("2026-12-05T05:00:00.000Z") }]}
        unreadCount={0}
        role="STUDENT"
      />,
    );

    expect(screen.getByText("Đã đọc")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Đánh dấu đã đọc/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Đánh dấu tất cả đã đọc" })).not.toBeInTheDocument();
  });

  it("links a lecturer notification to the registration inbox", () => {
    render(
      <NotificationsView
        notifications={[
          {
            ...notification,
            type: "REGISTRATION_SUBMITTED",
            title: "Có sinh viên mới đăng ký đề tài",
          },
        ]}
        unreadCount={1}
        role="LECTURER"
      />,
    );

    expect(screen.getByRole("link", { name: "Xem danh sách đăng ký" })).toHaveAttribute(
      "href",
      "/lecturer/registrations",
    );
  });

  it("offers the lecturer registration inbox in the empty state", () => {
    render(<NotificationsView notifications={[]} unreadCount={0} role="LECTURER" />);

    expect(
      screen.getByRole("link", { name: "Xem đăng ký của sinh viên" }),
    ).toHaveAttribute("href", "/lecturer/registrations");
  });
});
