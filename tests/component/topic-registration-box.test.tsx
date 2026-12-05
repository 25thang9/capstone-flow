import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { formatDateTime } from "@/lib/text";

vi.mock("@/lib/dal", () => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("@/features/registrations/actions", () => ({
  registerAction: vi.fn(),
  withdrawRegistrationAction: vi.fn(),
}));

vi.mock("@/features/registrations/queries", () => ({
  getMyTopicRegistration: vi.fn(),
}));

import { TopicRegistrationBoxView } from "@/features/topics/components/topic-registration-box";

const OPEN_CAPACITY = { status: "OPEN" as const, maxStudents: 3, acceptedCount: 1 };

describe("TopicRegistrationBoxView", () => {
  it("khách xem đề tài đang nhận thấy nút đăng nhập và đăng ký kèm tham số next", () => {
    render(
      <TopicRegistrationBoxView topicId="topic-1" lecturerId="lec-1" capacity={OPEN_CAPACITY} user={null} />,
    );

    expect(screen.getByRole("link", { name: "Đăng nhập để đăng ký" })).toHaveAttribute(
      "href",
      "/login?next=%2Ftopics%2Ftopic-1",
    );
    expect(screen.getByRole("link", { name: "Tạo tài khoản sinh viên" })).toHaveAttribute(
      "href",
      "/register?next=%2Ftopics%2Ftopic-1",
    );
  });

  it("đề tài đã đủ sinh viên hiện thông báo đã đủ và không mời đăng nhập", () => {
    render(
      <TopicRegistrationBoxView
        topicId="topic-1"
        lecturerId="lec-1"
        capacity={{ status: "OPEN", maxStudents: 2, acceptedCount: 2 }}
        user={null}
      />,
    );

    expect(screen.getByText("Đề tài đã đủ sinh viên")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Đăng nhập để đăng ký" })).not.toBeInTheDocument();
  });

  it("đề tài đã đóng hiện thông báo đã đóng", () => {
    render(
      <TopicRegistrationBoxView
        topicId="topic-1"
        lecturerId="lec-1"
        capacity={{ status: "CLOSED", maxStudents: 2, acceptedCount: 0 }}
        user={null}
      />,
    );

    expect(screen.getByText("Đề tài đã đóng")).toBeInTheDocument();
  });

  it("giảng viên chủ đề tài thấy nút điều hướng tới trang quản lý đề tài", () => {
    render(
      <TopicRegistrationBoxView
        topicId="topic-1"
        lecturerId="lec-1"
        capacity={OPEN_CAPACITY}
        user={{ id: "lec-1", name: "Trần Minh Khoa", email: "gv.khoa@example.com", role: "LECTURER" }}
      />,
    );

    expect(screen.getByText("Đề tài của bạn")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Quản lý đề tài" })).toHaveAttribute("href", "/lecturer/topics");
  });

  it("tài khoản quản trị viên thấy thông báo chỉ dành cho sinh viên", () => {
    render(
      <TopicRegistrationBoxView
        topicId="topic-1"
        lecturerId="lec-1"
        capacity={OPEN_CAPACITY}
        user={{ id: "admin-1", name: "Quản trị Khoa", email: "admin@example.com", role: "ADMIN" }}
      />,
    );

    expect(screen.getByText("Chỉ dành cho sinh viên")).toBeInTheDocument();
  });

  it("sinh viên thấy tài khoản đang dùng và hướng dẫn dưới lời nhắn", () => {
    render(
      <TopicRegistrationBoxView
        topicId="topic-1"
        lecturerId="lec-1"
        capacity={OPEN_CAPACITY}
        registration={null}
        user={{
          id: "sv-1",
          name: "Nguyễn Nhật Đăng",
          email: "sv@example.com",
          role: "STUDENT",
          mssv: "12345678",
        }}
      />,
    );

    expect(screen.getByText(/Đăng ký bằng tài khoản/)).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Nhật Đăng")).toBeInTheDocument();
    expect(screen.getByText(/sv@example\.com/)).toBeInTheDocument();
    expect(screen.getByText("Giới thiệu ngắn về bạn và lý do chọn đề tài. Tối đa 1000 ký tự.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Mã số sinh viên" })).toHaveValue("12345678");
    expect(screen.getByRole("textbox", { name: "Mã số sinh viên" })).toHaveAttribute("readonly");
    expect(screen.getByRole("textbox", { name: "Mã số sinh viên" })).toHaveClass("read-only:bg-muted");
  });

  it.each([
    ["PENDING", "Chờ phản hồi", true],
    ["ACCEPTED", "Đã nhận", false],
    ["REJECTED", "Từ chối", false],
  ] as const)("sinh viên thấy trạng thái %s thay cho form đăng ký", (status, label, canWithdraw) => {
    const submittedAt = new Date("2026-12-04T05:00:00.000Z");
    render(
      <TopicRegistrationBoxView
        topicId="topic-1"
        lecturerId="lec-1"
        capacity={{ status: "CLOSED", maxStudents: 2, acceptedCount: 2 }}
        registration={{ id: "registration-1", status, createdAt: submittedAt }}
        user={{ id: "sv-1", name: "Nguyễn Nhật Đăng", email: "sv@example.com", role: "STUDENT" }}
      />,
    );

    expect(screen.getByText("Bạn đã đăng ký đề tài này")).toBeInTheDocument();
    expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByText(`Thời gian gửi: ${formatDateTime(submittedAt)}`)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Xem đăng ký của tôi" })).toHaveAttribute(
      "href",
      "/my-registrations",
    );
    if (canWithdraw) {
      expect(screen.getByRole("button", { name: "Rút đơn" })).toBeInTheDocument();
    } else {
      expect(screen.queryByRole("button", { name: "Rút đơn" })).not.toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: "Gửi đăng ký" })).not.toBeInTheDocument();
  });

  it("yêu cầu xác nhận trước khi rút đơn đang chờ", async () => {
    const user = userEvent.setup();
    render(
      <TopicRegistrationBoxView
        topicId="topic-1"
        lecturerId="lec-1"
        capacity={OPEN_CAPACITY}
        registration={{
          id: "registration-1",
          status: "PENDING",
          createdAt: new Date("2026-12-04T05:00:00.000Z"),
        }}
        user={{ id: "sv-1", name: "Nguyễn Nhật Đăng", email: "sv@example.com", role: "STUDENT" }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Rút đơn" }));
    expect(screen.getByRole("heading", { name: "Rút đơn đăng ký?" })).toBeInTheDocument();
    expect(screen.getByText("Đơn đăng ký đang chờ phản hồi sẽ bị xóa và không thể khôi phục.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Xác nhận rút đơn" })).toBeInTheDocument();
  });
});
