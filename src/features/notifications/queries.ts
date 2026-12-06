import "server-only";

import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import type { Role } from "@/generated/prisma/enums";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

const NOTIFICATION_LIMIT = 50;

const notificationSelect = {
  id: true,
  type: true,
  title: true,
  message: true,
  readAt: true,
  createdAt: true,
} satisfies Prisma.NotificationSelect;

export type UserNotification = Prisma.NotificationGetPayload<{
  select: typeof notificationSelect;
}>;

const countUnreadNotifications = cache((userId: string) =>
  prisma.notification.count({ where: { userId, readAt: null } }),
);

export async function getMyNotifications(): Promise<{
  notifications: UserNotification[];
  unreadCount: number;
  role: Role;
}> {
  const user = await requireRole("STUDENT", "LECTURER");
  const where = { userId: user.id };

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: NOTIFICATION_LIMIT,
      select: notificationSelect,
    }),
    countUnreadNotifications(user.id),
  ]);

  return { notifications, unreadCount, role: user.role };
}

export const getMyUnreadNotificationCount = cache(async (): Promise<number> => {
  const user = await requireRole("STUDENT", "LECTURER");
  return countUnreadNotifications(user.id);
});
