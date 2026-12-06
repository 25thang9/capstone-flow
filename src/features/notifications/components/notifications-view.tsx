import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import type { Role } from "@/generated/prisma/enums";
import { formatDateTime } from "@/lib/text";

import { MarkAllNotificationsReadForm, MarkNotificationReadForm } from "./notification-actions";
import type { UserNotification } from "../queries";

export function NotificationsView({
  notifications,
  unreadCount,
  role,
}: {
  notifications: UserNotification[];
  unreadCount: number;
  role: Role;
}) {
  const workspace =
    role === "LECTURER"
      ? { href: "/lecturer/registrations", label: "Xem đăng ký của sinh viên" }
      : role === "ADMIN"
        ? { href: "/admin", label: "Mở trang quản trị" }
        : { href: "/my-registrations", label: "Xem đăng ký của tôi" };

  return (
    <section aria-label="Thông báo của tôi">
      <PageHeader
        title="Thông báo"
        description={
          unreadCount === 1
            ? "Bạn có 1 thông báo chưa đọc."
            : `Bạn có ${unreadCount} thông báo chưa đọc.`
        }
        crumbs={[{ label: "Trang chủ", href: "/" }, { label: "Thông báo" }]}
        actions={unreadCount > 0 ? <MarkAllNotificationsReadForm /> : undefined}
      />

      {notifications.length === 0 ? (
        <div className="rounded-xl border bg-card px-6 py-10 text-center">
          <h2 className="text-lg font-semibold">Bạn chưa có thông báo nào</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Thông báo sẽ xuất hiện khi có hoạt động mới liên quan đến bạn.
          </p>
          <Button asChild className="mt-5">
            <Link href={workspace.href}>{workspace.label}</Link>
          </Button>
        </div>
      ) : (
        <ul aria-label="Danh sách thông báo" className="space-y-3">
          {notifications.map((notification) => {
            const isUnread = notification.readAt === null;
            const registrationHref =
              notification.type === "REGISTRATION_SUBMITTED"
                ? "/lecturer/registrations"
                : "/my-registrations";
            const registrationLinkLabel =
              notification.type === "REGISTRATION_SUBMITTED"
                ? "Xem danh sách đăng ký"
                : "Xem đăng ký";

            return (
              <li key={notification.id}>
                <article
                  className={`flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center ${
                    isUnread ? "border-primary/30 bg-secondary/40" : "bg-card"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold">{notification.title}</h2>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          isUnread
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {isUnread ? "Chưa đọc" : "Đã đọc"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{notification.message}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                      <time dateTime={notification.createdAt.toISOString()}>
                        {formatDateTime(notification.createdAt)}
                      </time>
                      <Link
                        href={registrationHref}
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {registrationLinkLabel}
                      </Link>
                    </div>
                  </div>
                  <MarkNotificationReadForm
                    notificationId={notification.id}
                    title={notification.title}
                    isRead={!isUnread}
                  />
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
