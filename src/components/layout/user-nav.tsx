import Link from "next/link";
import { BellIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getMyUnreadNotificationCount } from "@/features/notifications/queries";
import { getCurrentUser } from "@/lib/dal";
import { ROLE_LABEL } from "@/lib/roles";

import { UserMenu } from "./user-menu";

const WORKSPACE_LINK = {
  STUDENT: { href: "/my-registrations", label: "Đăng ký của tôi" },
  LECTURER: { href: "/lecturer", label: "Khu giảng viên" },
  ADMIN: { href: "/admin", label: "Quản trị" },
} as const;

export async function UserNav({ mobile = false }: { mobile?: boolean } = {}) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <>
        <Button asChild variant="ghost">
          <Link href="/login" className={mobile ? "w-full justify-start" : undefined}>
            Đăng nhập
          </Link>
        </Button>
        <Button asChild className={mobile ? "w-full justify-start" : undefined}>
          <Link href="/register">Đăng ký</Link>
        </Button>
      </>
    );
  }

  const workspace = WORKSPACE_LINK[user.role];
  const canReceiveNotifications = user.role !== "ADMIN";
  const unreadCount = canReceiveNotifications ? await getMyUnreadNotificationCount() : 0;
  const notificationsLink = canReceiveNotifications ? (
    <Button
      asChild
      variant="ghost"
      className={mobile ? "w-full justify-start gap-2" : "relative size-9 p-0"}
    >
      <Link
        href="/notifications"
        aria-label={
          unreadCount > 0
            ? `Thông báo, ${unreadCount} thông báo chưa đọc`
            : "Thông báo"
        }
      >
        <BellIcon aria-hidden="true" />
        <span className={mobile ? undefined : "sr-only"}>Thông báo</span>
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className={
              mobile
                ? "ml-auto rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground"
                : "absolute -top-1 -right-1 min-w-4 rounded-full bg-primary px-0.5 text-center text-xs leading-4 text-primary-foreground"
            }
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </Link>
    </Button>
  ) : null;

  return (
    <>
      {notificationsLink}
      {mobile ? null : (
        <Button asChild variant="outline" className="hidden sm:inline-flex">
          <Link href={workspace.href}>{workspace.label}</Link>
        </Button>
      )}
      <UserMenu
        name={user.name}
        email={user.email}
        roleLabel={ROLE_LABEL[user.role]}
        workspace={workspace}
        mobile={mobile}
      />
    </>
  );
}
