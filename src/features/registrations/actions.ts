"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { z } from "zod";

import { type ActionState, failure, success, validationFailure } from "@/lib/action-state";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

import { registrationSchema } from "./schema";

function isPrismaError(error: unknown, code: string): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

export async function registerAction(
  topicId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const student = await requireRole("STUDENT");

  const parsedTopicId = z.string().trim().min(1).max(40).safeParse(topicId);
  if (!parsedTopicId.success) return failure("Mã đề tài không hợp lệ.", formData);

  const parsed = registrationSchema.safeParse({
    studentCode: String(formData.get("studentCode") ?? ""),
    className: String(formData.get("className") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    message: String(formData.get("message") ?? ""),
  });
  if (!parsed.success) return validationFailure(parsed.error, formData);

  const topic = await prisma.topic.findUnique({
    where: { id: parsedTopicId.data },
    select: {
      status: true,
      maxStudents: true,
      _count: {
        select: {
          registrations: { where: { status: "ACCEPTED" } },
        },
      },
      registrations: {
        where: { studentId: student.id },
        select: { id: true },
      },
    },
  });

  if (!topic) return failure("Đề tài không còn tồn tại.", formData);
  if (topic.registrations.length > 0) {
    return failure("Bạn đã đăng ký đề tài này rồi.", formData);
  }
  if (topic._count.registrations >= topic.maxStudents) {
    return failure("Đề tài đã nhận đủ sinh viên.", formData);
  }
  if (topic.status !== "OPEN") {
    return failure("Đề tài hiện không nhận đăng ký mới.", formData);
  }

  try {
    await prisma.registration.create({
      data: {
        ...parsed.data,
        topicId: parsedTopicId.data,
        studentId: student.id,
      },
    });
  } catch (error) {
    // Ràng buộc unique (topicId, studentId) chặn gửi trùng gần như đồng thời.
    if (isPrismaError(error, "P2002")) {
      return failure("Bạn đã đăng ký đề tài này rồi.", formData);
    }
    throw error;
  }

  revalidatePath("/", "layout");
  return success("Đã gửi đăng ký. Giảng viên sẽ phản hồi sau.");
}