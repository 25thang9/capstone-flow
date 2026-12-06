import { Suspense } from "react";
import type { Metadata } from "next";

import { Skeleton } from "@/components/ui/skeleton";
import { NotificationsView } from "@/features/notifications/components/notifications-view";
import { getMyNotifications } from "@/features/notifications/queries";

export const metadata: Metadata = { title: "Thông báo" };

export default function NotificationsPage() {
  return (
    <main className="container-page min-h-[calc(100dvh-4rem)] py-8 sm:py-10">
      <Suspense fallback={<Skeleton className="h-48 w-full rounded-xl" />}>
        <MyNotifications />
      </Suspense>
    </main>
  );
}

async function MyNotifications() {
  const { notifications, unreadCount, role } = await getMyNotifications();
  return <NotificationsView notifications={notifications} unreadCount={unreadCount} role={role} />;
}
