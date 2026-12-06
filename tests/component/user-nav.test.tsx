import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { UserNav } from "@/components/layout/user-nav";
import { getMyUnreadNotificationCount } from "@/features/notifications/queries";
import { getCurrentUser } from "@/lib/dal";

vi.mock("@/lib/dal", () => ({ getCurrentUser: vi.fn() }));
vi.mock("@/features/notifications/queries", () => ({
  getMyUnreadNotificationCount: vi.fn(),
}));
vi.mock("@/components/layout/user-menu", () => ({
  UserMenu: () => <div data-testid="user-menu" />,
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getMyUnreadNotificationCount).mockResolvedValue(2);
});

describe("UserNav notifications", () => {
  it("shows unread notifications to lecturers", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: "lecturer-1",
      name: "Nguyễn An",
      email: "lecturer@example.edu",
      role: "LECTURER",
    });

    render(await UserNav());

    expect(screen.getByRole("link", { name: "Thông báo, 2 thông báo chưa đọc" })).toHaveAttribute(
      "href",
      "/notifications",
    );
    expect(getMyUnreadNotificationCount).toHaveBeenCalledOnce();
  });

  it("does not show notification controls to admins", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: "admin-1",
      name: "Quản trị viên",
      email: "admin@example.edu",
      role: "ADMIN",
    });

    render(await UserNav());

    expect(screen.queryByRole("link", { name: /Thông báo/ })).not.toBeInTheDocument();
    expect(getMyUnreadNotificationCount).not.toHaveBeenCalled();
  });
});
