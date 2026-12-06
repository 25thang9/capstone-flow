"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { type ActionState, failure, success, validationFailure } from "@/lib/action-state";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

const markReadSchema = z.object({
  notificationId: z.string().trim().min(1).max(40),
});

const markAllReadSchema = z.object({
  intent: z.literal("mark-all-read"),
});

export async function markNotificationReadAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole("STUDENT", "LECTURER");
  const parsed = markReadSchema.safeParse({
    notificationId: String(formData.get("notificationId") ?? ""),
  });
  if (!parsed.success) return validationFailure(parsed.error, formData);

  const { count } = await prisma.notification.updateMany({
    where: {
      id: parsed.data.notificationId,
      userId: user.id,
      readAt: null,
    },
    data: { readAt: new Date() },
  });
  if (count === 0) return failure("Thông báo không tồn tại hoặc đã được đọc.", formData);

  revalidatePath("/notifications");
  revalidatePath("/", "layout");
  return success("Đã đánh dấu thông báo là đã đọc.");
}

export async function markAllNotificationsReadAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole("STUDENT", "LECTURER");
  const parsed = markAllReadSchema.safeParse({
    intent: String(formData.get("intent") ?? ""),
  });
  if (!parsed.success) return validationFailure(parsed.error, formData);

  const { count } = await prisma.notification.updateMany({
    where: { userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });
  if (count === 0) return failure("Không còn thông báo chưa đọc.", formData);

  revalidatePath("/notifications");
  revalidatePath("/", "layout");
  return success("Đã đánh dấu tất cả thông báo là đã đọc.");
}
