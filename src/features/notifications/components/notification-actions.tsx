"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { idleState } from "@/lib/action-state";

import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "../actions";

export function MarkNotificationReadForm({
  notificationId,
  title,
  isRead,
}: {
  notificationId: string;
  title: string;
  isRead: boolean;
}) {
  const [state, formAction, pending] = useActionState(markNotificationReadAction, idleState);

  if (isRead) {
    return state.status === "success" ? <p role="status">{state.message}</p> : null;
  }

  return (
    <div className="shrink-0">
      <form action={formAction}>
        <input type="hidden" name="notificationId" value={notificationId} />
        <Button
          type="submit"
          variant="outline"
          size="sm"
          disabled={pending}
          aria-label={`Đánh dấu đã đọc: ${title}`}
        >
          {pending ? "Đang cập nhật…" : "Đánh dấu đã đọc"}
        </Button>
      </form>
      {state.status === "error" ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}

export function MarkAllNotificationsReadForm() {
  const [state, formAction, pending] = useActionState(markAllNotificationsReadAction, idleState);

  return (
    <div>
      <form action={formAction}>
        <input type="hidden" name="intent" value="mark-all-read" />
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? "Đang cập nhật…" : "Đánh dấu tất cả đã đọc"}
        </Button>
      </form>
      {state.status === "error" ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {state.message}
        </p>
      ) : null}
      {state.status === "success" ? (
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
